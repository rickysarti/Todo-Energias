import { NextRequest } from 'next/server'
import { siteConfig } from '@/lib/config'

// Script para el <head>: inserta la insignia del Ranking Solar (que cuenta la visita) en
// <div id="ranking-todoenergias"></div> si existe, o al final de la página.
export async function GET(req: NextRequest) {
  const slug = (req.nextUrl.searchParams.get('e') ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60)
  const estilo = (req.nextUrl.searchParams.get('estilo') ?? 'posicion').replace(/[^a-z]/g, '')
  const base = siteConfig.url
  const js = `(function(){if(window.__rankingTE)return;window.__rankingTE=1;var s=${JSON.stringify(slug)};if(!s)return;
function go(){var a=document.createElement('a');a.href=${JSON.stringify(base)}+'/ranking?ref='+s;a.target='_blank';a.rel='noopener';
a.title='Ranking de empresas de energía solar de Argentina | TodoEnergías';
var i=document.createElement('img');i.src=${JSON.stringify(base)}+'/api/ranking/contador/'+s+'?estilo=${estilo}';i.alt='Ranking Solar Argentina - TodoEnergías';
i.width=${estilo === 'mini' ? 88 : 150};i.height=${estilo === 'mini' ? 31 : 56};i.style.border='0';a.appendChild(i);
var c=document.getElementById('ranking-todoenergias');if(c){c.appendChild(a);}else{var d=document.createElement('div');d.style.cssText='text-align:center;padding:12px 0';d.appendChild(a);document.body.appendChild(d);}}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',go);}else{go();}})();`
  return new Response(js, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
