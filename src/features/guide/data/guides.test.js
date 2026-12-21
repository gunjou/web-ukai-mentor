import { existsSync } from "fs";

import { GUIDES } from "./guides";

test("setiap gambar panduan tersedia untuk HP dan laptop", () => {
  const files = GUIDES.flatMap(({ topics }) => topics)
    .flatMap(({ steps }) => steps)
    .filter(({ image }) => image)
    .flatMap(({ image }) => [`${image}-hp.webp`, `${image}-laptop.webp`]);

  expect(files.filter((file) => !existsSync(`public/guide-images/${file}`))).toEqual([]);
});
