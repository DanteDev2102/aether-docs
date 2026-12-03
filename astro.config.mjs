// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Published on GitHub Pages at https://dantedev2102.github.io/aether-docs/
export default defineConfig({
	site: 'https://dantedev2102.github.io',
	base: '/aether-docs',
	integrations: [
		starlight({
			title: 'Aether',
			description: 'A type-safe, zero-reflection web framework for Go, built on net/http.',
			logo: { src: './src/assets/logo.svg' },
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/DanteDev2102/aether' },
			],
			editLink: {
				baseUrl: 'https://github.com/DanteDev2102/aether-docs/edit/main/',
			},
			customCss: ['./src/styles/custom.css'],
			lastUpdated: true,
			sidebar: [
				{ label: 'Getting Started', items: [{ autogenerate: { directory: 'getting-started' } }] },
				{ label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
				{ label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
				{ label: 'Design Decisions', items: [{ autogenerate: { directory: 'decisions' } }] },
				{ label: 'Performance', items: [{ autogenerate: { directory: 'performance' } }] },
			],
		}),
	],
});
