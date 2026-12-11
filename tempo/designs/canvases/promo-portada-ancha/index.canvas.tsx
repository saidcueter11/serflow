import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { Guia, Intro, TextosAdmin } from "./Notas";
import { Celular390, ConAncha768, ConAncha1024, ConAncha1440, ConAncha1920, SinAncha1024, SinAncha1440 } from "./Pagina";

export default function PromoPortadaAnchaCanvas() {
  return (
    <Canvas name="Promo portada ancha">
      <Storyboard id="Intro" name="Portada ancha de la promo (PRI-13)" component={Intro} layout={{ x: 0, y: 0 }} />
      <Storyboard id="ConAncha768" name="Con portada ancha · 768" component={ConAncha768} layout={{ x: 800, y: 0 }} />
      <Storyboard id="ConAncha1024" name="Con portada ancha · 1024" component={ConAncha1024} layout={{ x: 1648, y: 0 }} />
      <Storyboard id="ConAncha1440" name="Con portada ancha · 1440" component={ConAncha1440} layout={{ x: 2752, y: 0 }} />
      <Storyboard id="ConAncha1920" name="Con portada ancha · 1920" component={ConAncha1920} layout={{ x: 4272, y: 0 }} />
      <Storyboard id="SinAncha1024" name="Sin portada ancha (como hoy) · 1024" component={SinAncha1024} layout={{ x: 800, y: 3000 }} />
      <Storyboard id="SinAncha1440" name="Sin portada ancha (como hoy) · 1440" component={SinAncha1440} layout={{ x: 1904, y: 3000 }} />
      <Storyboard id="Celular390" name="Celular 390 · con portada ancha (no cambia)" component={Celular390} layout={{ x: 3424, y: 3000 }} responsive />
      <Storyboard id="Guia" name="Guía del encuadre 2:1 (admin)" component={Guia} layout={{ x: 3900, y: 3000 }} />
      <Storyboard id="TextosAdmin" name="Textos del paso del admin" component={TextosAdmin} layout={{ x: 5080, y: 3000 }} />
    </Canvas>
  );
}
