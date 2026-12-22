import * as T from './three/three.module.min.js';

export function createStage() {
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, .1, 30);
  camera.position.z = 6;
  const reel = new T.Group(), slate = new T.Group();
  scene.add(reel, slate, new T.HemisphereLight(0xfff4df, 0x658ddd, 1.7));
  for (const [x,y,z,color] of [[3,5,4,0xffebc0],[-4,-2,2,0x9fcdff],[1,2,-3,0xffac42]]) {
    const light = new T.DirectionalLight(color, 3);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const metal = color => new T.MeshStandardMaterial({color, metalness:.52, roughness:.32});
  const gold = metal(0xffb637), navy = metal(0x14223b), cream = metal(0xfff4db);
  function add(parent, geometry, material, x=0,y=0,z=0) {
    const mesh = new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const face = new T.Shape();
  face.absarc(0,0,1.51,0,2*Math.PI);
  for (let i=0;i<6;i++) {
    const hole = new T.Path();
    hole.absarc(.91*Math.cos(i*Math.PI/3),.91*Math.sin(i*Math.PI/3),.365,0,2*Math.PI,true);
    face.holes.push(hole);
  }
  const plate = new T.ExtrudeGeometry(face,{depth:.055,bevelThickness:.025,bevelSize:.025,curveSegments:40});
  for (const z of [-.36,.30]) {
    add(reel,plate,gold,0,0,z);
    add(reel,new T.TorusGeometry(1.49,.043,10,96),cream,0,0,z+.04);
  }
  add(reel,new T.CylinderGeometry(1.37,1.37,.55,96),navy).rotation.x=Math.PI/2;
  add(reel,new T.TorusGeometry(.24,.085,16,48),cream,0,0,.39);
  add(reel,new T.CircleGeometry(.17,32),navy,0,0,.39);
  const box = (w,h,d) => new T.BoxGeometry(w,h,d);
  add(slate,box(2.62,1.57,.22),navy,0,-.38);
  for (const y of [-.05,-.47,-.87]) add(slate,box(2.32,.035,.02),gold,0,y,.12);
  for (const x of [-.4,.4]) add(slate,box(.035,.41,.02),gold,x,-.26,.12);
  const hinge = new T.Group();
  hinge.position.set(-1.31,.64,0);
  slate.add(hinge);
  for (const part of [slate,hinge]) {
    const x = part===slate ? 0 : 1.31, y = part===slate ? .48 : .17;
    add(part,box(2.62,.32,.26),gold,x,y);
    for(let i=-2;i<=2;i++) add(part,box(.24,.34,.02),navy,x+i*.49,y,.14).rotation.z=.48;
  }
  add(slate,new T.CircleGeometry(.12,32),cream,-1.19,.64,.17);
  let frame, angle=0, goal=0;
  function render() {
    angle += (goal-angle)*.14;
    reel.rotation.set(.24,-.49+.23*Math.sin(angle),angle);
    slate.rotation.set(.12,.37*Math.cos(angle),-.12);
    hinge.rotation.z=.24+.22*Math.sin(angle*3);
    renderer.render(scene,camera);
    frame = Math.abs(goal-angle)>.002 ? requestAnimationFrame(render) : null;
  }
  return (mount,progress) => {
    if (!mount) return;
    if (renderer.domElement.parentNode !== mount) mount.append(renderer.domElement);
    mount.classList.add('ready');
    const size = mount.clientWidth;
    if (renderer.domElement.clientWidth !== size || renderer.domElement.width !== Math.floor(size*renderer.getPixelRatio())) renderer.setSize(size,size);
    slate.visible = !!mount.closest('#services');
    reel.visible = !slate.visible;
    goal = progress*2.8+.4;
    if (!frame) render();
  };
}
