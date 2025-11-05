import { ActionFunctionArgs, json } from "@remix-run/node";
import {
  Form,
  useActionData,
  useFetcher,
  useNavigation,
} from "@remix-run/react";
import { useEffect, useState } from "react";

import { serverGet } from "~/db/getFlowers";

import { enqueueNewsletter, enqueueSendEmail } from "~/queue/queue.server";

let counterSendEmail = 0;
let counterNewsletter = 0;

const postEntPoint = async (formData) => {
  const email = formData.get("email");
  const NumOfUserAction = formData.get("action");

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return json("Invalid email!", { status: 400 });
  }

  // Jobs are queued and not processed immediately.
  // This function is asynchronous because it is writing
  // the job to redis for our worker to later pick up.

  if (NumOfUserAction === "1") {
    const resp = await enqueueSendEmail(email);
    counterSendEmail++;
    return json(
      `Email queued for SendEmail ${counterSendEmail} | with id ${resp.id} | result: ${resp.data} | ${email}!`
    );
  } else {
    const resp = await enqueueNewsletter(email);
    counterNewsletter++;
    return json(
      `Email queued for Newsletter ${counterNewsletter} | with id ${resp.id} | result: ${resp.data} | ${email}!`
    );
  }
};

const getEndPoint = async () => {
  return json(await serverGet());
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const intent = formData.get("_intent");

  if (intent === "post") {
    return await postEntPoint(formData);
  } else if (intent === "get") {
    return await getEndPoint();
  }
};

export default function Index() {
  const actionMessage = useActionData<typeof action>();
  const navigation = useNavigation();
  const [messages, setMessages] = useState<string[]>([]);
  // const [flowers, setFlowers] = useState<any[]>([]);
  const fetcher = useFetcher();

  // const handleGetFlowers = async () => {
  //   const resp = await serverGet();
  //   setFlowers(resp);
  // };

  useEffect(() => {
    actionMessage && setMessages((prevArr) => [...prevArr, actionMessage]);
  }, [actionMessage]);

  return (
    <main
      style={{
        display: "flex",
        width: "400px",
        alignItems: "flex-start",
        justifyContent: "space-between",
      }}
    >
      <div>
        <Form method="post">
          <h2>Send an email</h2>
          <label>
            <div>Email Address</div>
            <input name="email" type="email" />
          </label>

          <label>
            <div>Action</div>
            <input name="action" type="text" defaultValue={1} />
          </label>

          <div>
            <button type="submit" name="_intent" value="post">
              Send
              {/* {navigation.state == "idle" ? "Send" : "Sending"} */}
              {/* {navigation.state === "submitting" ? "Sending..." : "Send"} */}
            </button>
          </div>
        </Form>
        {messages.map((message) => (
          <p
            key={message}
            style={{
              width: "300px",
              border: message.includes("SendEmail")
                ? "1px solid gray"
                : undefined,
            }}
          >
            <b>{message}</b>
          </p>
        ))}
      </div>

      <div>
        <fetcher.Form method="post">
          <button type="submit" name="_intent" value="get">
            Get Flowers
          </button>
        </fetcher.Form>

        {/* {flowers.map((flower) => (
          <div key={flower.name}>
            <p>{flower.name}</p>
            <p>Price: {flower.price}</p>
            <p>Color: {flower.color}</p>
          </div>
        ))} */}

        {fetcher.data && <pre>{JSON.stringify(fetcher.data, null, 2)}</pre>}
      </div>
    </main>
  );
}
