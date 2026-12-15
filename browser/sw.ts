/// <reference lib="webworker" />

import { ImageStore } from "./store.ts";

declare const globalThis: ServiceWorkerGlobalScope;

globalThis.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === "POST" && url.pathname === "/sw/inbox") {
    event.respondWith((async () => {
      const formData = await event.request.formData();
      const files = formData.getAll("imageData[]")
        .filter((f): f is File => f && f instanceof File || false);
      try {
        await ImageStore.saveAll(files);
      } catch (error) {
        return Response.json({ error }, { status: 400 });
      }
      return Response.redirect("/", 303);
    })());
  }
});
