# Open Field Inspection Toolkit
An independent, bilingual field-visit planning toolkit for civil engineers and inspection teams. This is an early-stage prototype; no adoption or download statistics are claimed.

## Features
- Import CSV exported from Excel or paste tab-separated Excel data (up to 200 visits).
- Validate project identifiers and coordinates, edit status and notes, export CSV.
- Estimate route distance using the Haversine formula and improve visit order with nearest-neighbor plus bounded 2-opt.
- Fixed start/end, including returning to the start.
- Prepare Arabic or English readiness messages and open individual coordinates in Maps.
- No backend, accounts, or runtime dependencies. Session data is not persisted automatically.

**Important:** distances are straight-line estimates, not road distances or travel times. Optimization is heuristic, not guaranteed globally optimal. This is a planning aid, not a replacement for professional judgment or inspection codes. CSV is supported; native .xlsx import is not.

## Quick start
Requires Python 3 for the local server and Node 18+ for tests. Open a terminal in this folder:
```sh
npm test
npm start
```
Visit http://localhost:8000 and click Load sample data. To deploy on static hosting, publish this folder as-is. All data stays in memory in the browser; exporting creates a local CSV file. Maps and WhatsApp links share the selected content with those external services only when opened.

## CSV schema
```csv
id,stage,lat,lon,status,notes
DEMO-01,Foundations,26.398,50.103,Pending,Synthetic example
```
The first four columns are mandatory. Coordinates use latitude then longitude in decimal degrees. IDs must be unique. Sample data is synthetic and does not identify actual sites.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Core functions in `src/toolkit.js` can be reused independently in ES module environments. See tests for usage examples.

## Roadmap
Driving-distance routing with a documented configurable provider; native XLSX support; accessible offline persistence with explicit export/delete options; multi-inspector assignment.

## العربية
أداة مستقلة ومفتوحة المصدر لتنظيم الزيارات الميدانية. تستورد CSV من Excel أو جدولًا منسوخًا، وتتيح ترتيب الزيارات وتعديل الملاحظات والحالات وتصدير البيانات وتجهيز رسائل عربية أو إنجليزية. الحد 200 زيارة. لتشغيلها استخدم `npm start` ثم افتح الرابط المحلي، وللاختبار استخدم `npm test`.

المسافة تقريبية بخط مستقيم وليست مسافة قيادة. لا يتم حفظ البيانات تلقائيًا بعد إغلاق الصفحة. لا تُرفع بيانات المستخدم إلى خادم المشروع، لكن فتح رابط الخرائط أو واتساب يشارك البيانات مع الخدمة الخارجية. لا تستخدم بيانات سرية في الأمثلة أو البلاغات العامة.

## License
MIT, see [LICENSE](LICENSE).
