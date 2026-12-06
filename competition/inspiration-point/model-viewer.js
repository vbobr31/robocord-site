(() => {
  const view=document.getElementById('view');
  if(!view||!window.THREE||!THREE.GLTFLoader){view?.classList.add('error');return;}
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.outputEncoding=THREE.sRGBEncoding;
  view.insertBefore(renderer.domElement,document.getElementById('preview'));
  scene.add(new THREE.HemisphereLight(0xffffff,0x547da3,2));
  const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(3,6,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0x9ed5ff,1);rim.position.set(-4,4,-3);scene.add(rim);
  const pivot=new THREE.Group();scene.add(pivot);
  let yaw=-.35,pitch=0,dragging=false,lastX=0,lastY=0,ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function resize(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);camera.position.set(3.15,1.9,3.9);camera.lookAt(0,.7,0);}
  function frame(){requestAnimationFrame(frame);if(!ready||document.hidden)return;if(!dragging&&!reduced.matches)yaw+=.0025;pivot.rotation.set(pitch,yaw,0);renderer.render(scene,camera);}
  view.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;view.setPointerCapture(e.pointerId);});
  view.addEventListener('pointermove',e=>{if(!dragging)return;yaw+=(e.clientX-lastX)*.009;pitch=Math.max(-.35,Math.min(.35,pitch+(e.clientY-lastY)*.005));lastX=e.clientX;lastY=e.clientY;});
  const release=()=>{dragging=false;};view.addEventListener('pointerup',release);view.addEventListener('pointercancel',release);
  new THREE.GLTFLoader().load('../../assets/basebot-cart.glb',g=>{
    const model=g.scene,bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    if(!Number.isFinite(size.x)||Math.max(size.x,size.z)<.01)throw new Error('Invalid model geometry');
    model.position.set(-center.x,-bounds.min.y,-center.z);
    pivot.scale.setScalar(2.5/Math.max(size.x,size.z));pivot.add(model);
    ready=true;view.classList.add('ready');resize();
  },undefined,()=>{view.classList.add('error');document.getElementById('hint').textContent='3D-модель не загрузилась';});
  window.addEventListener('resize',resize);resize();frame();
})();
