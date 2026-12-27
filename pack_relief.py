"""Pack the local relief at build time, leaving the editable grids in source."""
import base64
import itertools
import json
import math
import sys
from pathlib import Path


def emit(data, value):
    while value >= 128:
        data.append(128 | (value & 127))
        value >>= 7
    data.append(value)


def encode(g):
    size = g["n"] ** 2
    heights, cover = g.pop("h"), g.pop("cover")
    if len(heights) != size or len(cover) != size:
        raise ValueError("Unexpected relief dimensions")
    raw = bytearray()
    previous = 0
    for height in heights:
        dm = round(10 * height)
        if dm / 10 != height or abs(dm) > 100000:
            raise ValueError("Expected heights in tenths of a metre")
        delta = dm - previous
        emit(raw, delta * 2 if delta >= 0 else -delta * 2 - 1)
        previous = dm
    for code, run in itertools.groupby(cover):
        raw.append(code)
        emit(raw, sum(1 for _ in run))
    # Preserve the sign of elevations rounded to -0.0 at the coast.
    negative_zero = [i for i, h in enumerate(heights) if h == 0 and math.copysign(1, h) < 0]
    return [g, base64.b64encode(raw).decode("ascii"), negative_zero]


# One inline block per grid. There are no extra fetches, eval or third-party decoders.
DECODER = """
function unpackL1([g,payload,negativeZero=[]]){
 const data=atob(payload),size=g.n*g.n
 let pos=0,dm=0
 function read(){
  let result=0
  for(let shift=0;shift<=21&&pos<data.length;shift+=7){
   const byte=data.charCodeAt(pos++)
   result|=(byte&127)<<shift
   if(byte<128)return result
  }
  throw Error('Invalid relief number')
 }
 const h=new Float64Array(size),cover=new Uint8Array(size)
 for(let i=0;i<size;i++){
  const d=read()
  dm+=(d>>>1)^-(d&1)
  h[i]=dm/10
 }
 for(const i of negativeZero)h[i]=-0
 for(let i=0;i<size;){
  const code=data.charCodeAt(pos++),end=i+read()
  if(end<=i||end>size)throw Error('Invalid cover run')
  cover.fill(code,i,end)
  i=end
 }
 if(pos!==data.length)throw Error('Trailing relief bytes')
 return Object.assign(g,{h,cover})
}
"""


def pack(source):
    before, marker, tail = source.partition("const field6=")
    if not marker or marker in tail:
        raise ValueError("Expected a single relief table")
    table, rest = tail.split("\n", 1)
    grids = [encode(g) for g in json.loads(table)]
    packed = json.dumps(grids, ensure_ascii=False, separators=(",", ":"))
    return before + DECODER + marker + packed + ".map(unpackL1)\n" + rest


if __name__ == "__main__":
    sys.stdout.write(pack(Path(sys.argv[1]).read_text(encoding="utf-8")))
