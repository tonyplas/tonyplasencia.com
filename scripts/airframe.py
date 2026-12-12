"""Rebuild the small visual model with blender -b -t 2 -P scripts/airframe.py."""
import bpy
import math
import struct
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
pieces = []
black, shell, ridge, steel, light = 0x151f2c, 0x303d49, 0x8d9b9f, 0x55616a, 0xd8dfdc
green, amber, red = 0x52ffd1, 0xf8894f, 0xff4526

def part(obj, color, bevel=0):
    pieces.append((obj, color))
    if bevel:
        edge = obj.modifiers.new(name="Chamfer", type='BEVEL')
        edge.width, edge.segments = bevel, 2
    return obj

def box(x,y,z,w,l,h,ink,edge=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o = bpy.context.object
    for v in o.data.vertices:
        v.co.x*=w
        v.co.y*=l
        v.co.z*=h
    return part(o,ink,edge)

def roundel(x,y,z,r,h,ink):
    bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=r,depth=h,location=(x,y,z))
    return part(bpy.context.object,ink)

def strut(a,b,w,h,c,edge=0):
    a,b=Vector(a),Vector(b)
    o=box(*((a+b)*.5),w,(b-a).length,h,c,edge)
    o.rotation_euler=(b-a).to_track_quat('Y','Z').to_euler()

# Sculpted graphite camera body, two-piece cowl, battery latch and ribbed tail.
box(0,0,.034,.86,1.57,.52,shell,.165)
box(0,.06,.247,.82,1.45,.22,ridge,.10)
box(0,-.08,.336,.48,.99,.09,shell,.042)
box(0,-.65,.23,.63,.28,.18,black,.05)
box(0,-.752,.01,.68,.15,.308,black,.042)
box(0,-.832,.067,.457,.016,.051,green)
box(0,-.836,.067,.19,.018,.036,0xf2fffc)
for i in range(6):
    box(0,-.41+i*.105,.384,.34,.045,.022,black)
for d in (-1,1):
    box(.398*d,0,.13,.054,.95,.105,black,.022)
    box(.425*d,-.405,.145,.015,.39,.035,amber)
    strut((d*.29,-.43,-.06),(d*.49,-.51,-.43),.072,.092,steel)
    strut((d*.29,.34,-.11),(d*.49,.29,-.43),.072,.092,steel)
    box(.49*d,-.1,-.441,.105,1.12,.084,black,.025)
    for s in (-1,1):
        x,y,z=1.18*d,.87*s,.15+s*.055
        strut((.265*d,.255*s,.07),(x,y,z),.217,.158,shell,.037)
        strut((.515*d,.424*s,.16),(x,y,z+.07),.087,.026,ridge)
        roundel(x,y,z-.084,.154,.158,black)
        roundel(x,y,z-.076,.158,.048,red if s==-1 else green)
        roundel(x,y,z+.041,.153,.158,steel)
        roundel(x,y,z+.125,.116,.055,black)
        roundel(x,y,z+.159,.066,.025,light)
box(0,-.12,-.306,.41,.51,.27,shell,.096)
for y,r,c in [(-.365,.141,black),(-.41,.118,steel),(-.425,.091,black),(-.44,.056,0x285979)]:
    roundel(0,y,-.305,r,.056,c).rotation_euler.x=math.pi/2

# Compact triangle stream in east, up, forward order, with baked studio lighting.
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
dst=Path(__file__).resolve().parents[1]/'public/oak/airframe.bin'
with dst.open('wb') as stream:
    for obj,rgb in pieces:
        model=obj.evaluated_get(graph)
        mesh=model.to_mesh()
        mesh.calc_loop_triangles()
        for tri in mesh.loop_triangles:
            n=model.matrix_world.to_3x3() @ tri.normal
            lum=1 if rgb in (green,amber,red,0xf2fffc) else .45+.65*max(0,n.dot(Vector((-.42,-.65,.69))))+.45*max(0,n.x)
            for j in tri.vertices:
                v=model.matrix_world @ mesh.vertices[j].co
                stream.write(struct.pack('<hhhBBB',*[round(k*8192) for k in [v.x,v.z,v.y]],*[min(255,round(lum*(rgb>>k&255))) for k in (16,8,0)]))
        model.to_mesh_clear()
print(dst,dst.stat().st_size)
