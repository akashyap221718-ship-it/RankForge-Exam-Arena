import { Client } from "@replit/object-storage";

const client = new Client({
  bucketId: "replit-objstore-b1919518-f58e-42c6-914b-0f5549b93c1b",
});

try {
  const result = await client.list({ maxResults: 5 });

  if (!result.ok) {
    console.error("Storage connection failed:", result.error);
    process.exitCode = 1;
  } else {
    console.log("Storage connection successful!");
    console.log("Objects found:", result.value.length);
    console.log(result.value.map((item) => item.name));
  }
} catch (error) {
  console.error("Storage test failed:", error);
  process.exitCode = 1;
}
