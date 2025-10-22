import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";
import { after } from "~/backend/after";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: async () => {
        console.log("request handler started");
        after(async () => {
          console.log("after work unit started");
        });
        console.log("request handler finished");
        return json({ message: "Hello World" });
      },
    },
  },
});
