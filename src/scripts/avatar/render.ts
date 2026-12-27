import { Part, stride } from './mesh'
import { eyeCenter, eyeRadius, sculpt } from './sculpt'
import type { Pose } from './motion'

const common = `
precision highp float;
varying vec3 n, pigment, local, tangent, view;
varying float material;
uniform vec2 gaze;
const vec3 center=vec3(${eyeCenter.join(',')});
const float radius=${eyeRadius};
mat2 rotate(float angle) {
  float c=cos(angle), s=sin(angle);
  return mat2(c,s,-s,c);
}
float sq(float x) { return x*x; }
`

const vertex =
  common +
  `
attribute vec3 position, normal, color, target, targetNormal;
attribute float part;
uniform vec3 pose;
uniform vec2 shoulder;
uniform float blink;

vec3 orient(vec3 p, float yaw, float pitch, float roll) {
  p.xz*=rotate(yaw);
  p.yz*=rotate(pitch);
  p.xy=rotate(roll)*p.xy;
  return p;
}

void main() {
  float side=sign(position.x);
  float weight=(part>=${Part.Eye}. && part<${Part.Lip}.) ? blink : 0.;
  vec3 p=mix(position,target,weight);
  n=mix(normal,targetNormal,weight);
  pigment=color/255.;
  material=part;
  bool head=part>=${Part.Skin}.;
  float yaw=head ? pose.x : shoulder.x;
  float pitch=head ? pose.y : 0.;
  float roll=head ? pose.z : shoulder.y;
  if(part==${Part.Eye}.) {
    p.z=center.z+sqrt(max(0.,radius*radius-sq(abs(p.x)-center.x)-sq(p.y-center.y)));
    n=normalize(p-vec3(side*center.x,center.yz));
  }
  if(part==${Part.Lid}. || part==${Part.Lash}.) {
    // Follow the convex arc of the cornea through a partial blink.
    p.z+=1.46*blink*(1.-blink)*sq(position.y-target.y);
  }
  if(part==${Part.Brow}.) {
    float raise=-.041*blink;
    p.y+=raise;
    p.z+=.011-.3*raise;
  }
  local=p;
  p.y+=.37;
  p=orient(p,yaw,pitch,roll);
  n=orient(n,yaw,pitch,roll);
  tangent=orient(targetNormal,yaw,pitch,roll);
  p.y-=.37;
  p.x+=head ? .052+shoulder.x*.44 : 0.;
  // 60 mm lens on a 36 mm gate. Perspective depth range is 4 to 10.
  p.y+=.17;
  view=vec3(0.,0.,7.14)-p;
  gl_Position=vec4(p.xy*(120./36.),(14.*view.z-80.)/6.,view.z);
}`

const fragment =
  common +
  `
vec3 eyeball(vec3 N, vec3 V) {
  float side=sign(local.x);
  vec3 axis=normalize(local-vec3(side*center.x,center.yz));
  axis.xz*=rotate(-side*.399-.009-gaze.x);
  axis.yz*=rotate(-.01-gaze.y);
  vec2 uv=axis.xy*radius;
  uv.x*=.917;
  float r=length(uv);
  vec3 iris=mix(vec3(.172,.092,.063),vec3(.59,.343,.215),smoothstep(-.074,.095,-uv.y));
  iris*=.84+.16*exp(-sq((r-.086)/.016));
  iris=mix(iris,vec3(.145,.076,.059),smoothstep(.091,.109,r));
  iris=mix(vec3(.059,.047,.048),iris,smoothstep(.064,.07,r));
  float edge=smoothstep(.0,.18,min(pigment.x,1.-pigment.x));
  vec3 white=vec3(.986,.956,.93)*(.792+.208*edge)*(.804+.196*smoothstep(.0,.36,pigment.y));
  vec3 c=mix(iris,white,smoothstep(.106,.111,r));
  c*=1.-.423*pow(pigment.y,3.8);
  c+=vec3(.065,.067,.068)*smoothstep(.63,.86,pigment.y);
  vec2 offset=uv+.064*gaze;
  float shine=1.-smoothstep(.023,.031,length(offset-vec2(-.037,.04)));
  shine+=.78*(1.-smoothstep(.007,.012,length(offset-vec2(.039,-.029))));
  return mix(c,vec3(1.),shine)+.047*pow(1.-clamp(dot(N,V),0.,1.),2.);
}

void main() {
  vec3 N=normalize(n), V=normalize(view);
  vec3 key=normalize(vec3(-.57,.79,.78)), H=normalize(V+key);
  float wrap=max(0.,(dot(N,key)+.53)/1.53);
  float spec=max(0.,dot(N,H));
  float edge=pow(1.-clamp(dot(N,V),0.,1.),2.);
  vec3 rim=vec3(.71,.81,.95)*pow(max(0.,dot(N,normalize(vec3(.94,.49,-.23)))),3.);
  vec3 light=vec3(.625,.54,.51)+vec3(.43,.501,.522)*wrap+N.y*.065;
  vec3 c=pigment*light + rim*.291 + edge*.077 + pow(spec,29.)*.066;
  if(material<.5) {
    float seam=abs(local.x)-1.24-.37*(local.y+1.93);
    float fold=exp(-sq(seam/.059))-.56*exp(-sq((seam-.071)/.072));
    c=pigment*(.657+.407*wrap+.022*N.y-.093*fold)+rim*.208;
  } else if(material<1.5) {
    c*=1.-.31*smoothstep(-1.44,-.92,local.y);
  } else if((abs(material-${Part.Skin}.)<.5 || abs(material-${Part.Lid}.)<.5) && local.z>.42) {
    float x=abs(local.x), y=local.y;
    float tip=exp(-sq(x/.087)-sq((y+.22)/.072));
    float cheek=exp(-sq((x-.456)/.216)-sq((y+.218)/.191));
    float nose=exp(-sq((x-.144)/.074)-sq((y+.21)/.15));
    float temple=exp(-sq((x-.664)/.114)-sq((y-.13)/.436));
    float moustache=exp(-sq((x-.187)/.165)-sq((y+.439)/.05));
    float brow=exp(-sq((x-.346)/.253)-sq((y-.264)/.071));
    c+=vec3(.082,.066,.059)*tip+vec3(.075,.067,.059)*cheek;
    c*=1.-.126*brow-.182*moustache-.079*nose-.059*temple;
  } else if(abs(material-${Part.Hair}.)<.5) {
    float parallel=dot(normalize(tangent),H);
    float sheen=pow(max(0.,1.-sq(parallel+.09)),19.);
    float edgeLight=pow(max(0.,1.-sq(parallel-.39)),64.)*pow(spec,3.);
    c=pigment*(.58+.51*wrap)+rim*.27+edge*.081+vec3(1.,.87,.76)*(.178*sheen*pow(spec,3.)+.067*pow(spec,19.)+.042*edgeLight);
  } else if(abs(material-${Part.Beard}.)<.5 || abs(material-${Part.Brow}.)<.5) {
    c=pigment*(.65+.46*wrap)+rim*.198+edge*.053+pow(spec,9.)*.058;
  } else if(abs(material-${Part.Eye}.)<.5) {
    c=eyeball(N,V);
  } else if(abs(material-${Part.Lash}.)<.5) {
    c=pigment*(.63+.45*wrap);
  } else if(abs(material-${Part.Lip}.)<.5) {
    c=pigment*(.842+.208*wrap)+.066*pow(spec,22.);
  } else if(material>${Part.Mouth - 0.5}) {
    float x=abs(2.*pigment.x-1.);
    c=vec3(.255,.067,.059)*(1.-.45*pow(x,3.));
  }
  gl_FragColor=vec4(c,1.);
}`

export function renderer(canvas: HTMLCanvasElement) {
  const options = { antialias: true, alpha: true }
  const gl = (canvas.getContext('webgl2', options) ??
    canvas.getContext('webgl', options)) as WebGLRenderingContext | null
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  const { vertices, indices } = sculpt()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  for (const [offset, name] of ['position', 'normal', 'color', 'part', 'target', 'targetNormal'].entries()) {
    const index = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(
      index,
      offset === 3 ? 1 : 3,
      gl.FLOAT,
      false,
      stride * 4,
      offset * 12 - (offset > 3 ? 8 : 0),
    )
  }
  const [pose, blink, gaze, shoulder] = ['pose', 'blink', 'gaze', 'shoulder'].map((name) =>
    gl.getUniformLocation(program, name),
  )
  return (p: Pose) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(pose, p.yaw, p.pitch, p.roll)
    gl.uniform1f(blink, p.blink)
    gl.uniform2f(gaze, p.eyeX, p.eyeY)
    gl.uniform2f(shoulder, p.body, p.roll * 0.16)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
  }
}
