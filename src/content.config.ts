// Editable content for modivision.in. Every collection here is editable in the admin panel (.pages.yml).
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, file } from 'astro/loaders';

/** Icons available in the sprite (src/components/Sprite.astro). Keep in sync with .pages.yml options. */
export const ICONS = [
  'shirt', 'chef-hat', 'hard-hat', 'gift', 'fire-extinguisher', 'test-tube-diagonal', 'fuel', 'notebook-pen',
  'signpost', 'air-vent', 'gauge', 'droplets', 'shield-check', 'spool', 'swatch-book', 'ruler', 'package-check',
  'award', 'users', 'factory', 'truck', 'sparkles', 'clock', 'badge-indian-rupee', 'clipboard-list', 'search-check',
  'glasses', 'footprints', 'link', 'hand', 'briefcase-medical', 'traffic-cone', 'pen-line', 'coffee', 'shopping-bag',
] as const;

/** Sector house colours (design-system/modivision/MASTER.md). */
export const HOUSES = ['pumps', 'schools', 'hotels', 'industry', 'corporate'] as const;

const sectors = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/sectors' }),
  schema: z.object({
    name: z.string(),                       // "Petrol pumps"
    menuName: z.string(),                   // short label for the nav
    order: z.number(),
    house: z.enum(HOUSES),
    tagline: z.string(),                    // short line on the homepage weave
    title: z.string(),                      // H1 on the sector page
    lede: z.string(),
    seoDescription: z.string(),
    ctaLabel: z.string().default('Request a quote'),
    norms: z.string().optional(),           // e.g. oil company compliance note
    normsLogos: z.array(z.object({ name: z.string(), logo: z.string().optional() })).default([]),
    kitTitle: z.string(),
    kitIntro: z.string(),
    kit: z.array(z.object({
      name: z.string(),
      items: z.string(),
      icon: z.enum(ICONS),
    })),
    galleryTitle: z.string().optional(),
    stepsTitle: z.string().optional(),
    steps: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    quoteTitle: z.string(),
    quoteSector: z.string(),                // label shown in the quote list chip
    quoteItems: z.array(z.string()),
  }),
});

const products = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/products' }),
  schema: z.object({
    name: z.string(),
    sector: z.enum(HOUSES),
    line: z.string(),                       // e.g. "Petrol pump uniforms"
    image: z.string(),
    imageSmall: z.string().optional(),
    alt: z.string().optional(),
    detail: z.string().optional(),          // short spec line, e.g. "Shirt + trousers"
    brand: z.string().optional(),           // oil company or client name, protected from translation
    order: z.number().default(100),
    featured: z.boolean().default(false),   // show on the sector page gallery
    stock: z.boolean().default(false),      // illustration photo: shown on sector pages, never on Products
    credit: z.string().optional(),          // e.g. "Unsplash 2QRk56RJJN8"
  }),
});

const clients = defineCollection({
  loader: file('./src/data/clients.json'),
  schema: z.object({
    name: z.string(),
    short: z.string().optional(),
    logo: z.string().optional(),            // leave empty to show the name as text
    order: z.number().default(100),
  }),
});

const testimonials = defineCollection({
  loader: file('./src/data/testimonials.json'),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string().optional(),            // e.g. "Dealer, IndianOil outlet, Sundargarh"
    year: z.number().optional(),
    photo: z.string().optional(),
  }),
});

const lines = defineCollection({
  loader: file('./src/data/lines.json'),
  schema: z.object({
    name: z.string(),
    house: z.enum(HOUSES),
    summary: z.string(),
    link: z.string(),
    linkLabel: z.string(),
    order: z.number(),
  }),
});

export const collections = { sectors, products, clients, testimonials, lines };
