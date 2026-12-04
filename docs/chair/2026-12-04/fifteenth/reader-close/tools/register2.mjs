import { register } from 'node:module';
register(new URL('./hooks2.mjs', import.meta.url).href);
