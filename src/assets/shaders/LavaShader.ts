import * as THREE from 'three'

export const LavaShader = {
    uniforms: {
        time: { value: 0 },
        baseColor: { value: new THREE.Color(0xff0000) },
        glowColor: { value: new THREE.Color(0xffa500) }
    },
    vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    uniform float time;

    // Simplex 3D Noise 
    // Just a placeholder for noise function to keep it simple or we can import a library
    // For now using a simple sin wave combination for vertex displacement
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      
      vec3 pos = position;
      // Heartbeat / pulsing effect
      float pulse = sin(time * 3.0) * 0.05 + 1.0;
      pos *= pulse;
      
      // Heat haze distortion on wings (approximated by position)
      if (pos.x > 0.5 || pos.x < -0.5) {
        pos.y += sin(pos.x * 10.0 + time * 5.0) * 0.1;
      }

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
    fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    uniform float time;
    uniform vec3 baseColor;
    uniform vec3 glowColor;

    void main() {
      // Vein pattern
      float noise = sin(vUv.x * 20.0 + time) * sin(vUv.y * 20.0 - time);
      
      float intensity = smoothstep(0.0, 0.2, noise);
      
      vec3 color = mix(baseColor, glowColor, intensity);
      
      // Fresnel rim glow
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      float rim = 1.0 - dot(vNormal, viewDir);
      color += glowColor * pow(rim, 2.0) * 0.5;

      gl_FragColor = vec4(color, 1.0);
    }
  `
}
