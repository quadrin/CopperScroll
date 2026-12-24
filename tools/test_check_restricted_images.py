import hashlib, importlib.util, unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("check_restricted_images", Path(__file__).with_name("check_restricted_images.py"))
check = importlib.util.module_from_spec(spec); spec.loader.exec_module(check)


class RestrictedImages(unittest.TestCase):
    def test_paths(self):
        for path in ["images/previews/a/b.jpg", "research/x/UC15245505.jpg", "x/uc15245505_crop.PNG", "usc/DSS_3Q15_CT2_RCT_T.tif",
                     "atlas/research/assets/plans/copper-scroll-studies2004/imaging-figures-pp51-53.pdf"]:
            self.assertEqual(len(check.problems([("0" * 40, path)], set())), 1, path)
        for path in ["atlas-site/scroll/strip13.webp", "atlas/public/images/plan.jpg", "research/sources/usc_copper_scroll_images/index.csv"]:
            self.assertEqual(check.problems([("0" * 40, path)], set()), [], path)

    def test_renamed_copy(self):
        blobs = check.restricted_blobs()
        self.assertEqual(len(blobs), 2277)
        blob = "a" * 40
        listed = {hashlib.sha256(blob.encode()).hexdigest()}
        self.assertEqual(len(check.problems([(blob, "figures/renamed.jpg")], listed)), 1)
        self.assertEqual(check.problems([("b" * 40, "figures/other.jpg")], listed), [])


if __name__ == "__main__":
    unittest.main()
