export const publicSiteUrl=(import.meta.env.VITE_PUBLIC_SITE_URL||(import.meta.env.PROD?'https://bkgclasses.in':'http://127.0.0.1:5173')).replace(/\/$/,'');
