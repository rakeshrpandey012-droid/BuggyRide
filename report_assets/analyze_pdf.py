import pymupdf

doc = pymupdf.open("report_assets/BuggyRide_Final_Submission_Report.pdf")
print("Total pages:", len(doc))
for i, page in enumerate(doc):
    lines = [l.strip() for l in page.get_text().splitlines() if l.strip()]
    body = [l for l in lines if "BuggyRide: Campus Mobility" not in l and "Department of Computer Science" not in l]
    first = body[0][:75] if body else "(empty)"
    chars = sum(len(x) for x in body)
    print(f"P{i+1:02d} | imgs={len(page.get_images())} | chars={chars:04d} | {first}")
