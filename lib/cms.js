import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { get } from "@vercel/blob";
import { hasBlobStorage, writeBlob, getBlobClientOptions } from "./blob-storage.js";
import { usesCmsDatabase, readCmsCollection, readAllCmsCollections, writeCmsCollection } from "./cms-database.js";

export const COLLECTIONS = {
  courses: "courses.json",
  professors: "professors.json",
  coordination: "coordination.json",
  testimonials: "testimonials.json",
  "testimonial-templates": "testimonial-templates.json",
  areas: "areas.json",
  "formation-levels": "formation-levels.json",
  statuses: "statuses.json",
};

const LEGACY_TESTIMONIALS = {
  "testimonials-text": "texto",
  "testimonials-video": "video",
  "testimonials-image": "imagem",
};

const BLOB_PREFIX = "cms/";

function blobPathname(name) {
  return `${BLOB_PREFIX}${COLLECTIONS[name]}`;
}

/** Pasta das coleções em modo local; CMS_LOCAL_DIR aponta para uma cópia (ex.: .dev-data/cms). */
function localCmsDir() {
  return process.env.CMS_LOCAL_DIR?.trim() || join(process.cwd(), "data", "cms");
}

function repoPath(name) {
  return join(localCmsDir(), COLLECTIONS[name]);
}

function legacyRepoPath(legacyKey) {
  return join(localCmsDir(), `${legacyKey}.json`);
}

async function readFromBlob(pathname) {
  if (!hasBlobStorage()) return null;

  try {
    const result = await get(pathname, {
      access: "private",
      ...getBlobClientOptions(),
    });
    if (result?.statusCode !== 200 || !result.stream) return null;

    const text = await new Response(result.stream).text();
    if (!text.trim()) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function readFromRepo(name) {
  const raw = await readFile(repoPath(name), "utf8");
  return JSON.parse(raw);
}

async function readLegacyTestimonialsFromRepo() {
  const merged = [];

  for (const [legacyKey, tipo] of Object.entries(LEGACY_TESTIMONIALS)) {
    try {
      const raw = await readFile(legacyRepoPath(legacyKey), "utf8");
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) continue;

      for (const item of items) {
        merged.push({
          ...item,
          tipo: item.tipo || tipo,
          video_url: item.video_url || "",
          thumbnail: item.thumbnail || "",
          foto: item.foto || item.thumbnail || "",
          imagem: item.imagem || "",
          legenda: item.legenda || "",
          profissao: item.profissao || "",
          texto: item.texto || "",
        });
      }
    } catch {
      /* arquivo legado ausente */
    }
  }

  return merged;
}

async function readTestimonialsCollection() {
  const fromBlob = await readFromBlob(blobPathname("testimonials"));
  if (fromBlob !== null) return fromBlob;

  try {
    return await readFromRepo("testimonials");
  } catch {
    return readLegacyTestimonialsFromRepo();
  }
}

/** Modelos de seção foram removidos — só cards de depoimento são editáveis. */
function normalizeTestimonialTemplates(data) {
  if (!Array.isArray(data)) return [];
  return data.filter((t) => t?.escopo === "item");
}

export async function readCollection(name) {
  if (!COLLECTIONS[name]) {
    throw Object.assign(new Error("Coleção não encontrada"), { status: 404 });
  }

  if (name === "testimonials") {
    if (usesCmsDatabase()) {
      const fromDatabase = await readCmsCollection("testimonials");
      if (fromDatabase !== null) return fromDatabase;
    }
    return readTestimonialsCollection();
  }

  if (usesCmsDatabase()) {
    const fromDatabase = await readCmsCollection(name);
    if (fromDatabase !== null) {
      if (name === "testimonial-templates") {
        return normalizeTestimonialTemplates(fromDatabase);
      }
      return fromDatabase;
    }
  }

  const fromBlob = await readFromBlob(blobPathname(name));
  let data;
  if (fromBlob !== null) {
    data = fromBlob;
  } else {
    data = await readFromRepo(name);
  }

  if (name === "testimonial-templates") {
    return normalizeTestimonialTemplates(data);
  }

  return data;
}

export async function writeCollection(name, data) {
  if (!COLLECTIONS[name]) {
    throw Object.assign(new Error("Coleção não encontrada"), { status: 404 });
  }

  if (data === undefined || data === null) {
    throw Object.assign(new Error("Corpo da requisição inválido"), { status: 400 });
  }

  const payload = name === "testimonial-templates" ? normalizeTestimonialTemplates(data) : data;

  if (usesCmsDatabase()) {
    await writeCmsCollection(name, payload);
  } else {
    await writeBlob(blobPathname(name), JSON.stringify(payload, null, 2) + "\n");
  }

  const { publishCoursePages } = await import("./course-pages.js");

  if (name === "courses") {
    const all = await readAllCollections();
    const courses = Array.isArray(payload) ? payload : all.courses;
    return publishCoursePages(courses, {
      courses,
      professors: all.professors,
      coordination: all.coordination,
      testimonials: all.testimonials,
      testimonialTemplates: all["testimonial-templates"] || [],
      statuses: all.statuses,
    });
  }

  const republishCollections = new Set([
    "testimonials",
    "testimonial-templates",
    "coordination",
    "professors",
  ]);

  if (republishCollections.has(name)) {
    const all = await readAllCollections();
    all[name] = payload;
    return publishCoursePages(all.courses, {
      courses: all.courses,
      professors: all.professors,
      coordination: all.coordination,
      testimonials: all.testimonials,
      testimonialTemplates: all["testimonial-templates"] || [],
      statuses: all.statuses,
    });
  }
}

export async function readAllCollections() {
  // No D1 vem tudo numa consulta: o banco fica fora do Brasil e cada leitura em série custa uma ida e volta.
  const batch = await readAllCmsCollections();
  const all = {};
  for (const key of Object.keys(COLLECTIONS)) {
    if (batch?.[key] === undefined) {
      all[key] = await readCollection(key);
    } else {
      all[key] = key === "testimonial-templates" ? normalizeTestimonialTemplates(batch[key]) : batch[key];
    }
  }
  return all;
}
