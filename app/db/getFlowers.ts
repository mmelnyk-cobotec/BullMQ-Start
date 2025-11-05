import { redis } from "~/redis/redis.server";

const basicFlowers = [
  { name: "Tulip", price: 103, color: "yellow" },
  { name: "Rose", price: 156, color: "red" },
];

setTimeout(() => {
  basicFlowers.push({ name: "Narcissus", price: 79, color: "orange" });
}, 10000);

const mockDynamicDB = {
  get: async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return basicFlowers;
  },
};

export const serverGet = async () => {
  const cashedFlowers = await redis.get("flowers");

  if (cashedFlowers) {
    return cashedFlowers;
  }

  const flowers = await mockDynamicDB.get();
  await redis.set("test-key", JSON.stringify(flowers), "EX", 15);
  return flowers;
};
