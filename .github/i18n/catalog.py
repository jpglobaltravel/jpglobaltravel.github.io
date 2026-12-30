from pathlib import Path
from lxml import html, etree
import json, re
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode, unquote
p=Path(__file__).resolve().parent
root=p.parents[1]
cfg=json.loads((p/'catalog.json').read_text())
source=(p/'catalog-source.html').read_text()
origin='https://www.jpglobaltravel.com/'
langs=['es','en','pt','fr','it','de','zh','ru','tr','ja','ko']
tags={'es':'es','en':'en','pt':'pt-BR','fr':'fr','it':'it','de':'de','zh':'zh-Hans','ru':'ru','tr':'tr','ja':'ja','ko':'ko'}
names={'es':'Español','en':'English','pt':'Português','fr':'Français','it':'Italiano','de':'Deutsch','zh':'简体中文','ru':'Русский','tr':'Türkçe','ja':'日本語','ko':'한국어'}
navs={'es':('Navegación principal','Idioma','Elige tu país'),'en':('Main navigation','Language','Choose your country'),'pt':('Navegação principal','Idioma','Escolha o país'),'fr':('Navigation principale','Langue','Choisissez votre pays'),'it':('Navigazione principale','Lingua','Scegli il Paese')}
def page(l):return 'viator.html' if l=='es' else f'viator-{l}.html'
def home(l):return 'index.html' if l=='es' else f'index-{l}.html'
def quote(l):return 'cotizacion.html' if l=='es' else f'cotizacion-{l}.html'
sm=etree.parse(str(root/'sitemap.xml'))
available={urlsplit(x.text).path.lstrip('/') for x in sm.xpath('//*[local-name()="loc"]')}
available|={page(l) for l in langs}|{'index.html'}
def setmeta(head,key,value,attr='name'):
 els=head.xpath(f'./meta[@{attr}=$key]',key=key)
 if els:els[0].set('content',value)
 else:etree.SubElement(head,'meta',{attr:key,'content':value})
for l in langs:
 r=html.document_fromstring(source if l in cfg['dict'] else (root/page(l)).read_text());head=r.find('head')
 r.set('lang',tags[l]);r.set('data-catalog-language',l)
 if l in cfg['dict']:
  m=cfg['meta'][l]; d=cfg['dict'][l]
  expired=r.get_element_by_id('decflash-catalog');expired.getparent().remove(expired)
  for x in r.xpath('//body//text()[normalize-space()]'):
   e=x.getparent()
   if any(a.tag in ('script','style','svg') for a in [e,*e.iterancestors()]):continue
   t=' '.join(str(x).split());assert t in cfg['texts'],t
   v=d[str(cfg['texts'].index(t))]
   if x.is_tail:e.tail=v
   else:e.text=v
  for i,img in enumerate(r.xpath('//img[@alt]')):
   if str(i) in cfg['alt'][l]:img.set('alt',cfg['alt'][l][str(i)])
  head.find('title').text=m['title']
  for k,v in [('description',m['description']),('twitter:title',m['title']),('twitter:description',m['description'])]:setmeta(head,k,v)
  for k,v in [('og:title',m['title']),('og:description',m['description']),('og:url',origin+page(l)),('og:locale',m['og']),('og:image:alt',cfg['alt'][l]['1'])]:setmeta(head,k,v,'property')
  for x in head.xpath('./script[@type="application/ld+json"]'):
   schema=json.loads(x.text);schema.update(name=m['title'].split(' | ')[0],url=origin+page(l),inLanguage=tags[l],description=m['description']);x.text=json.dumps(schema,ensure_ascii=False)
  navlabels=(m['nav'],m['language'],m['country'])
 else:navlabels=navs[l]
 nav=r.xpath('//nav')[0];nav.set('aria-label',navlabels[0])
 for x in r.xpath('//*[@aria-label="Elige tu país" or @aria-label="Choose your country" or @aria-label="Escolha o país" or @aria-label="Choisissez votre pays" or @aria-label="Scegli il Paese"]'):x.set('aria-label',navlabels[2])
 switch=nav.xpath('.//span[@aria-label]')[0];switch.set('aria-label',navlabels[1]);switch.text=None
 for x in list(switch):switch.remove(x)
 for k in langs:
  a=etree.SubElement(switch,'a',href=page(k),hreflang=tags[k],lang=tags[k],title=names[k],style='display:inline-block;padding:5px;'+('font-weight:bold;text-decoration:underline;' if k==l else ''))
  a.text={'zh':'中文','ja':'日本語','ko':'한국어'}.get(k,k.upper());a.tail=' '
  if k==l:a.set('aria-current','page')
 for a in r.xpath('//a[@href]'):
  u=urlsplit(a.get('href'));path=u.path.lstrip('/');q=dict(parse_qsl(u.query,keep_blank_values=True))
  if u.netloc:
   if l in cfg['dict'] and 'viator.com' in u.netloc:
    a.set('href',urlunsplit((u.scheme,u.netloc,'/',u.query,u.fragment)))
    sp=etree.SubElement(a,'span',{'class':'jp-catalog-language-note'});sp.text=m['fallback']
   continue
  if not path:continue
  if path=='index.html' or re.fullmatch(r'index-[a-z]+\.html',path):path=home(l);q.pop('lang',None)
  elif path=='cotizacion.html' or re.fullmatch(r'cotizacion-[a-z]+\.html',path):path=quote(l);q.pop('lang',None)
  elif l in cfg['dict'] and path.startswith('excursion-'):
   local=path.removesuffix('.html')+'-'+l+'.html'
   en=path.removesuffix('.html')+'-en.html'
   if local in available:path=local;q.pop('lang',None)
   else:
    label=m['fallback'] if en in available else m['fallbackEs']
    if en in available:path=en;q.pop('lang',None)
    else:q['lang']='es'
    sp=etree.SubElement(a,'span',{'class':'jp-catalog-language-note'});sp.text=label
  a.set('href',urlunsplit(('','','/'+path if u.path.startswith('/') else path,urlencode(q),u.fragment)))
 if l in cfg['dict']:
  st=etree.SubElement(head,'style');st.text='.jp-catalog-language-note{display:inline;font-size:.78em;white-space:normal}'
 for x in head.xpath('./link[@rel="canonical"]'):x.set('href',origin+page(l))
 for x in head.xpath('./link[@rel="alternate"]'):head.remove(x)
 for k in langs:etree.SubElement(head,'link',rel='alternate',hreflang=tags[k],href=origin+page(k))
 etree.SubElement(head,'link',rel='alternate',hreflang='x-default',href=origin+page('es'))
 for s in r.xpath('//script'):
  code=s.text or ''
  if l in cfg['dict'] and "getElementById('decflash-catalog')" in code:s.getparent().remove(s)
  elif 'const pages =' in code and "requested" in code:
   s.text=re.sub(r'const pages = \{[^}]+\}', 'const pages = '+json.dumps({k:page(k) for k in langs}),code)
   s.text=re.sub(r'const current = "[a-z]+"', 'const current = '+json.dumps(l),s.text)
 (root/page(l)).write_bytes(etree.tostring(r,encoding='utf-8',method='html',doctype='<!DOCTYPE html>'))
