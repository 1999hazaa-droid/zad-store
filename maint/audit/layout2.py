"""اختبار المقاسات نفسه لكن تحت مسار /zad-store/ كما في الموقع المنشور."""
import sys
import common, layout_test as L
L.serve = common.serve; sys.argv = ["x", "--out", sys.argv[1]]; L.main()
