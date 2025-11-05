import { Job, Queue, QueueEvents, Worker } from "bullmq";

import { redis } from "../redis/redis.server";

export type JobData = {
  name: "newsletterJob" | "sendEmailJob" | string;
  emailAddress: string;
};

const newsletterHandler = async (job: Job) => {
  console.warn(`${job.name}: Sending email to ${job.data.emailAddress}`);
  await new Promise((resolve) => setTimeout(resolve, 2000));
  console.warn(`${job.name}: Email sent to ${job.data.emailAddress}`);
  return "RESULT wqqodwqdwvyxnbvcxyvc";
};

const sendEmailHandler = newsletterHandler;

const baseEmailHandler = async (job: Job) => {
  const name = job.data.name;
  switch (name) {
    case "newsletterJob": {
      return await newsletterHandler(job);
    }
    case "sendEmailJob": {
      return await sendEmailHandler(job);
    }
    default: {
      break;
    }
  }
};

const EMAIL_MANAGE_QUEUE = "email manage queue";

const connection = redis.duplicate();

const queue = new Queue(EMAIL_MANAGE_QUEUE);
const queueEvents = new QueueEvents(EMAIL_MANAGE_QUEUE);

const worker1 = new Worker(EMAIL_MANAGE_QUEUE, baseEmailHandler, {
  connection,
});

const worker2 = new Worker(EMAIL_MANAGE_QUEUE, baseEmailHandler, {
  connection,
});

// Ready queues
export const enqueueSendEmail = async (email: string) => {
  const job = await queue.add(
    "My Job AAA",
    { name: "sendEmailJob", emailAddress: email },
    { priority: 1 }
  );

  const id = job.id;
  // Dont use waitUntilFinished
  // antipattern. whz should we wait for background proccesses
  const data = await job.waitUntilFinished(queueEvents);
  // const data = "xxx";
  return { id, data };
};

export const enqueueNewsletter = async (email: string) => {
  const job = await queue.add(
    "my Job BBB",
    { name: "newsletterJob", emailAddress: email },
    { priority: 5 }
  );

  const id = job.id;
  const data = await job.waitUntilFinished(queueEvents);
  // const data = "xxx";
  return { id, data };
};
