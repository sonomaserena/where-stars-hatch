"""Extract the packed original paint from the disposable Blender input for tone generation."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import OUT,objects
_,body=objects()
mat=body.data.materials[0]
shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
img=shader.inputs['Base Color'].links[0].from_node.image
(OUT/'original-base.jpg').write_bytes(img.packed_file.data)
