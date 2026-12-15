# Jhon Paulo B. Guevarra — Portfolio

A dependency-light, static personal portfolio served from Vercel. It uses semantic HTML, a centralized CSS token system, and vanilla JavaScript; no application server or build step is required.

## Sections and behavior

- Overview, About, Education, Skills, Certifications, Projects, and Contact views share one responsive layout.
- The sidebar becomes a horizontally scrollable bottom navigation on small screens; URL fragments keep navigation shareable and browser history functional.
- Skill and project filters, theme preference, certificate preview, phone copy feedback, and a generated CV are implemented in `app.js`.
- The current content is positioned for the QA OJT opening at InspiringPG Inc. The visible technical stack is limited to networking, MySQL/SQL, Python, and Git; testing workflow and tools in the learning-focus section are not claimed work experience.
- The application link opens a prefilled email draft (recipient, subject, and body) using the hiring post's instructions. The applicant must attach the CV PDF and press Send in their mail app; browsers do not let a portfolio attach or send email automatically.
- Portfolio content and verified assets are data-driven in `app.js`. Update the profile, education, skills, project, and certificate data there. Only add verified contact or profile URLs.

The portfolio intentionally does not display fabricated QA experience, testing-tool experience, testimonials, or proficiency ratings. Postman, cURL, and Jira are described as tools to learn for the role, not current experience. Education uses a text timeline rather than stock imagery.

## Local review

Open `index.html` directly or serve this directory with any static file server. Check `app.js` syntax with `node --check app.js`. The Vercel project is configured as a static site with no build command; `vercel.json` supplies security headers. The CV generator loads the pinned jsPDF 2.5.1 CDN asset, with the browser print dialog as its fallback.

## SEO and deployment

Canonical, Open Graph, Twitter card metadata, `robots.txt`, and `sitemap.xml` point to `https://jp-cv.vercel.app/`. The repository root is the static site root on Vercel.
