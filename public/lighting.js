import {WebGLRenderer,Scene,OrthographicCamera,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,
  TorusGeometry,OctahedronGeometry,PointLight,HemisphereLight,Color,DoubleSide,AdditiveBlending,
  Texture,ShaderMaterial,PlaneGeometry,Vector4,Vector3} from 'three'

// Use the illustration's luminance as a fine bump map, with a curved base normal.
// Sample the alpha boundary towards the light to pick out the silhouette.
function makeRelief(geometry,map){
  const material=new ShaderMaterial({
    uniforms:{atlas:{value:map},crop:{value:new Vector4()},source:{value:new Vector3()},tint:{value:new Vector3()}},
    transparent:true,blending:AdditiveBlending,depthWrite:false,
    vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D atlas;
      uniform vec4 crop;
      uniform vec3 source,tint;
      varying vec2 st;
      vec4 pixel(vec2 uv){
        return texture2D(atlas,crop.xy+uv*crop.zw);
      }
      float heightAt(vec2 uv){
        vec4 p=pixel(uv);
        return dot(p.rgb,vec3(.21,.72,.07))*p.a;
      }
      void main(){
        vec4 color=pixel(st);
        if(color.a<.08)discard;
        vec2 d=vec2(.007,0.);
        vec2 slope=vec2(heightAt(st-d)-heightAt(st+d),heightAt(st-d.yx)-heightAt(st+d.yx));
        vec3 normal=normalize(vec3((st-.5)*2.+slope*2.3,.74));
        vec3 delta=source-vec3(st,0.);
        vec3 L=normalize(delta);
        float rim=1.-pixel(st+L.xy*.022).a;
        float lambert=max(0.,dot(L,normal));
        float spec=pow(max(0.,dot(normal,normalize(L+vec3(0.,0.,1.)))),14.);
        float amount=(.28*lambert+.33*spec+.84*rim)/(1.+1.8*dot(delta,delta));
        gl_FragColor=vec4(tint*amount,color.a);
      }`
  })
  return new Mesh(geometry,material)
}

// Coordinates in CSS pixels. Reuse all geometry between hits.
export function lighting(canvas,sheet){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl)return
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setClearColor(0,0)
  const scene=new Scene()
  const map=new Texture(sheet),quad=new PlaneGeometry()
  if(sheet.complete&&sheet.naturalWidth)map.needsUpdate=true
  else sheet.addEventListener('load',()=>{map.needsUpdate=true},{once:true})
  const relief=Array.from({length:4},()=>makeRelief(quad,map))
  scene.add(...relief)
  const camera=new OrthographicCamera(0,1,1,0,1,3000)
  camera.position.z=1500
  const crystal=new OctahedronGeometry(1)
  const rim=new TorusGeometry(1,.014,6,80,Math.PI*1.61)
  const group=new Group()
  scene.add(group,new HemisphereLight(0xffedcc,0x456bbc,1.3))
  const lamp=new PointLight(0xffaa25,2,0,1.65)
  scene.add(lamp)
  const gem=new MeshStandardMaterial({color:0xffd660,roughness:.23,metalness:.34,flatShading:true})
  const plasma=new MeshBasicMaterial({color:0xffe590,side:DoubleSide,blending:AdditiveBlending,transparent:true,depthWrite:false})
  const rings=Array.from({length:3},()=>new Mesh(rim,plasma))
  const shards=Array.from({length:12},()=>new Mesh(crystal,gem))
  group.add(...rings,...shards)
  const sun=new Color(0xffbc33),cyan=new Color(0x39ffde),white=new Color(0xffffff)
  let w=0,h=0,dirty=false
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dirty=true})
  canvas.addEventListener('webglcontextrestored',()=>{w=0;dirty=false})
  return ({W,H,time,x,y,r,accent,power,learn,travel,flash,actors,night})=>{
    if(dirty)return
    if(w!==W||h!==H){
      w=W;h=H
      renderer.setSize(w,h,false)
      Object.assign(camera,{right:w,top:h})
      camera.updateProjectionMatrix()
    }
    canvas.hidden=false
    if(accent)lamp.color.set(accent)
    else lamp.color.copy(learn?sun:cyan)
    group.visible=!!(learn||power)
    relief.forEach((mesh,i)=>{
      const a=actors[i]
      mesh.visible=!!a&&sheet.complete&&!!sheet.naturalWidth
      if(!mesh.visible)return
      const {left,bottom,width,height,crop}=a
      const [sx,sy,sw,sh]=crop
      const u=mesh.material.uniforms
      u.crop.value.set(sx/sheet.width,1-(sy+sh)/sheet.height,sw/sheet.width,sh/sheet.height)
      mesh.position.set(left+width*.5,h-bottom+height*.5,-50)
      mesh.scale.set(width,height,1)
      if(power){
        u.source.value.set((x-left)/width,(bottom-y)/height,.24)
        u.tint.value.set(lamp.color.r,lamp.color.g,lamp.color.b).multiplyScalar(1.8)
      }else{
        u.source.value.set(i?-.25:1.25,.87,.2)
        if(night)u.tint.value.set(i?1.6:.2,i?.3:1.05,1.7)
        else u.tint.value.set(1.35,.78,.23)
      }
    })
    const ground=learn&&!flash
    group.position.set(x,h-y,0)
    group.scale.setScalar(r)
    group.rotation.set(ground?1.36:time*.8,travel?1.1:0,time*(ground?.55:3))
    lamp.position.set(x+r*.34,h-y+r*.7,r*.9)
    lamp.intensity=7*r**1.65
    gem.color.copy(lamp.color)
    plasma.color.copy(lamp.color).lerp(white,.4)
    plasma.opacity=ground?.72:1
    rings.forEach((ring,i)=>{
      ring.visible=!ground||i<2
      ring.scale.setScalar(1-i*.15)
      ring.rotation.set(ground?0:i*Math.PI/3,ground?0:i*.63,i*3+time*(i%2?1:-1))
    })
    shards.forEach((m,i)=>{
      const angle=i*Math.PI/6+time*.24
      const size=(ground?.045:.09)*(1+.45*Math.cos(i*37))
      m.position.set(Math.cos(angle),Math.sin(angle),ground?.04*Math.sin(i+time*3):Math.sin(angle*2+time)*.55)
      m.scale.set(size,size,2*size)
      m.rotation.set(ground?0:time,time+i,angle)
    })
    renderer.render(scene,camera)
  }
}
