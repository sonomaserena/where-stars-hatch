"""Fast, offline checks for the strand tools and the geometry-only export."""
from pathlib import Path
import unittest

import numpy as np

import yarn
from fit import read, acc, edges


class WorkbenchTests(unittest.TestCase):
    def check_closed(self, v, f, components=1):
        self.assertTrue(np.isfinite(v).all())
        self.assertEqual(len(np.unique(f)), len(v))
        directed = edges(f)
        pairs = set(map(tuple, directed))
        self.assertEqual(len(pairs), len(directed))
        self.assertEqual(pairs, set(map(tuple, directed[:, ::-1])))
        self.assertEqual(len(v) - len(pairs)//2 + len(f), 2 * components)
        self.assertGreater(np.linalg.det(v[f]).sum(), 0)
        a, b, c = v[f].transpose(1, 0, 2)
        self.assertGreater(np.linalg.norm(np.cross(b-a, c-a), axis=1).min(), 0)

    def test_fitting_glb(self):
        doc, data = read(Path(__file__).with_name('fit.glb'))
        self.assertNotIn('animations', doc)
        self.assertNotIn('skins', doc)
        mesh, = doc['meshes']
        prim, = mesh['primitives']
        v = acc(doc, data, prim['attributes']['POSITION'])
        f = acc(doc, data, prim['indices']).reshape(-1, 3)
        self.assertEqual((len(v), len(f)), (7156, 14308))
        self.check_closed(v, f)
        self.assertAlmostEqual(float(v[:, 1].max()), 1.77908, places=4)

    def test_curved_guide(self):
        s = np.linspace(0, .35, 40)
        guide = np.c_[s, .014*np.sin(14*s), s**2]
        for kind, count in [('coil', 1), ('wave', 1), ('lock', 1), ('twist', 2), ('braid', 3)]:
            with self.subTest(kind=kind):
                paths = yarn.strands(guide, kind, .006, .14)
                self.assertEqual(len(paths), count)
                for line in paths:
                    self.check_closed(*yarn.tube(line, .006, sides=7, tip=.82))

    def test_helix(self):
        guide = [[0, 0, 0], [0, 0, .15]]
        def sample(hand, seed):
            return yarn.strands(guide, 'coil', .008, .05, handed=hand,
                                variation=.08, seed=seed)[0]
        line = sample(1, 15)
        np.testing.assert_array_equal(line, sample(1, 15))
        self.assertFalse(np.allclose(line, sample(1, 16)))
        for hand in [-1, 1]:
            p = sample(hand, 15)
            angle = np.unwrap(np.arctan2(p[:, 1], p[:, 0]))
            self.assertAlmostEqual(angle[-1]-angle[0], hand * 6 * np.pi)

    def test_bad_inputs(self):
        for guide in ([[0, 0, 0]]*2, [[0, 0, 0], [0, np.nan, 1]], [[0, 0, 0]]):
            with self.assertRaises(ValueError):
                yarn.strands(guide, 'coil', .01, .06)


if __name__ == '__main__':
    unittest.main()
