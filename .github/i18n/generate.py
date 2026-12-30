from pathlib import Path
from lxml import html, etree
import json, re
from urllib.parse import urlsplit,urlunsplit,parse_qsl,urlencode,quote
p=Path(__file__).resolve().parent
out=p.parents[1]
cfg=json.loads((p/'config.json').read_text()); original=(p/'source.html').read_text()
plain=json.loads((p/'plain.json').read_text())
langs=['es','en','pt','fr','it']; origin='https://www.jpglobaltravel.com/'
sitemap=etree.fromstring((out/'sitemap.xml').read_bytes())
available={urlsplit(x.text).path.lstrip('/') for x in sitemap.xpath('//*[local-name()="loc"]')}
def file(l):return 'index.html' if l=='es' else f'index-{l}.html'
def canonical(l):return origin+('' if l=='es' else file(l))
def add(parent,tag,**attrs):return etree.SubElement(parent,tag,attrs)
def setmeta(head,name,val,prop='name'):
    existing=head.xpath(f'./meta[@{prop}="{name}"]')
    if existing:existing[0].set('content',val)
    else:add(head,'meta',**{prop:name,'content':val})
def localize_href(h,l):
    if not h or h.startswith(('#','mailto:','tel:','https:','http:')):return h
    u=urlsplit(h); f=u.path.lstrip('/'); q=dict(parse_qsl(u.query,keep_blank_values=True))
    if not f or f=='index.html':
        return urlunsplit(('','',file(l),urlencode({k:v for k,v in q.items() if k!='lang'}),u.fragment))
    if f=='cotizacion.html':
        f='cotizacion'+('' if l=='es' else '-'+l)+'.html';q.pop('lang',None)
    elif (f.startswith(('excursion-','crucero-')) or f in ['viator.html','maceio-verano-2027.html']):
        dest=f.removesuffix('.html')+('' if l=='es' else '-'+l)+'.html'
        if dest in available:f=dest
        elif l!='es':q['lang']=l
    elif f.endswith('.html'):
        if l!='es':q['lang']=l
        else:q.pop('lang',None)
    return urlunsplit(('','','/'+f if h.startswith('/') else f,urlencode(q),u.fragment))
for l in langs:
    r=html.document_fromstring(original); head=r.find('head'); t=cfg['dict'][l]; m=cfg['meta'][l]
    r.set('lang',m['tag']);r.set('data-home-language',l)
    # Resolve plain body text that was previously outside the translation system.
    if l!='es':
        for e in r.xpath('//body//text()[normalize-space()]'):
            parent=e.getparent()
            if any(x.tag in ('script','style','svg') or x.get('data-i18n') or x.get('data-jp-social') for x in [parent,*parent.iterancestors()]):continue
            s=' '.join(str(e).split())
            if s not in plain:continue
            key=str(plain.index(s))
            if key not in cfg['plain']:continue
            v=cfg['plain'][key][l]
            if e.is_tail:parent.tail=v
            elif e.is_text:parent.text=v
        for i,img in enumerate(r.xpath('//body//img[@alt]')):
            if str(i) in cfg['alt']:img.set('alt',cfg['alt'][str(i)][l])
    for e in r.xpath('//body//*[@data-i18n]'):
        assert len(e)==0,(l,e.tag,e.get('data-i18n'))
        e.text=t[e.get('data-i18n')]
    # Static translations for social labels and accessible navigation.
    labels=dict(zip(['eyebrow','heading','social-agencia','social-personal','social-estudio','copy','whatsapp'],m['social']))
    for e in r.xpath('//body//*[@data-jp-social]'):
        k=e.get('data-jp-social')
        if k in labels:e.text=labels[k]
    nav=r.xpath('//nav[@aria-label="Navegación principal"]')[0];nav.set('aria-label',m['nav'])
    s=r.get_element_by_id('site-language');s.set('aria-label',m['picker'])
    for o in list(s):s.remove(o)
    for k in langs:
        o=etree.SubElement(s,'option',value=k,lang=cfg['meta'][k]['tag'])
        o.text=cfg['meta'][k]['name']
        if l==k:o.set('selected','selected')
    # Keep accessible language links without JavaScript.
    noscript=etree.SubElement(s.getparent(),'noscript')
    for i,k in enumerate(langs):
        a=etree.SubElement(noscript,'a',href=file(k),lang=cfg['meta'][k]['tag'],hreflang=cfg['meta'][k]['tag'])
        a.text=cfg['meta'][k]['name']
        if i<len(langs)-1:a.tail=' · '
    # Every local link remains a valid existing file; old shared pages use ?lang.
    for a in r.xpath('//a[@href]'):
        a.set('href',localize_href(a.get('href'),l))
    # Social destination URLs and WhatsApp prefill.
    for old,new in zip(["Instagram de JP Global Travel","Instagram de Experiencias de tu asesor","Instagram de JP Studio","Escríbenos por WhatsApp"],m['a11y']):
        for a in r.xpath('//*[@aria-label=$v]',v=old):a.set('aria-label',new)
    studio=r.get_element_by_id('social-estudio');studio.set('href','https://www.instagram.com/jpstudio.travel/');studio.attrib.pop('hidden',None)
    wa=r.get_element_by_id('jp-whatsapp');wa.set('href','https://wa.me/56954573228?text='+quote(m['msg']));wa.attrib.pop('hidden',None)
    # Replace dynamic language switching with static navigation and keep filters, offer handling and analytics.
    for script in r.xpath('//script'):
        code=script.text or ''
        if 'const jpTranslations =' in code:
            script.text=None;script.set('src','/jp-home-language.js')
        elif 'const jpStudioInstagram =' in code:
            script.getparent().remove(script)
        elif "function localize(){const l=selector.value;" in code:
            script.text=code.replace("a.href='index.html?lang='+l+'&pais='+c+'&servicio='+t+'#destinos-destacados'","a.href=(l==='es'?'index.html':'index-'+l+'.html')+'?pais='+c+'&servicio='+t+'#destinos-destacados'")
    # localize unknown alt labels for actual images; decorative country card images stay decorative.
    head.find('title').text=t['pageTitle']
    setmeta(head,'description',t['description'])
    setmeta(head,'og:title',t['pageTitle'],'property');setmeta(head,'og:description',t['description'],'property')
    setmeta(head,'og:url',canonical(l),'property');setmeta(head,'og:locale',m['og'],'property')
    setmeta(head,'twitter:title',t['pageTitle']);setmeta(head,'twitter:description',t['description'])
    setmeta(head,'twitter:image',origin+'jp-global-travel-og.jpg')
    head.xpath('./link[@rel="canonical"]')[0].set('href',canonical(l))
    for x in head.xpath('./link[@rel="alternate"]'):head.remove(x)
    for k in langs:add(head,'link',rel='alternate',hreflang=cfg['meta'][k]['tag'],href=canonical(k))
    add(head,'link',rel='alternate',hreflang='x-default',href=canonical('es'))
    s=head.xpath('./script[@type="application/ld+json"]')[0]
    schema=json.loads(s.text);schema['description']=t['description'];schema['slogan']=t['heroTitle'];s.text=json.dumps(schema,ensure_ascii=False)
    page=add(head,'script',type='application/ld+json')
    page.text=json.dumps({'@context':'https://schema.org','@type':'WebPage','name':t['pageTitle'],'description':t['description'],'url':canonical(l),'inLanguage':m['tag'],'about':{'@id':origin+'#agency'}},ensure_ascii=False)
    (out/file(l)).write_bytes(etree.tostring(r,method='html',encoding='utf-8',doctype='<!DOCTYPE html>'))
