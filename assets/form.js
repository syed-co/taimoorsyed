(function(){
  // HubSpot Forms API v3 (na3). Custom HTML form, no iframe embed.
  var HUBSPOT_ENDPOINT = 'https://api-na3.hsforms.com/submissions/v3/integration/submit/343982561/39e4faef-0c36-4407-8a45-55ac469f03d8';
  // Leave empty. Leads qualify through the form, then Taimoor replies by email.
  var BOOKING_URL = '';

  // Booking buttons stay pointed at the qualification form unless a booking URL is set.
  Array.prototype.forEach.call(document.querySelectorAll('[data-book]'), function(a){
    if(BOOKING_URL){ a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-book-only]'), function(a){
    if(BOOKING_URL){ a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.hidden = false; }
  });

  // Sticky mobile button
  var sticky = document.getElementById('stickyCta');
  if(sticky){
    var onScroll = function(){ sticky.classList.toggle('show', (window.pageYOffset || 0) > 520); };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  function cookieValue(name){
    var parts = ('; ' + document.cookie).split('; ' + name + '=');
    if(parts.length < 2) return '';
    return decodeURIComponent(parts.pop().split(';').shift() || '');
  }

  function articleSlugFromPath(path){
    var m = String(path || '').match(/^\/insights\/([^\/]+)\/?$/);
    return m ? m[1] : '';
  }

  // Remember ad, campaign, and article source tags so leads can be traced.
  var TRACK = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'];
  var tags = {};
  try {
    var qs = new URLSearchParams(window.location.search);
    TRACK.forEach(function(k){ if(qs.get(k)){ sessionStorage.setItem('sc_' + k, qs.get(k)); } });
    TRACK.forEach(function(k){ var v = sessionStorage.getItem('sc_' + k); if(v){ tags[k] = v; } });
    if(qs.get('source')){ sessionStorage.setItem('sc_source', qs.get('source')); }
    var pathSlug = articleSlugFromPath(window.location.pathname);
    if(pathSlug){ sessionStorage.setItem('sc_source', pathSlug); }
    var source = sessionStorage.getItem('sc_source'); if(source){ tags.source = source; }
    if(!sessionStorage.getItem('sc_ref') && document.referrer){ sessionStorage.setItem('sc_ref', document.referrer); }
    var ref = sessionStorage.getItem('sc_ref'); if(ref){ tags.referrer = ref; }
  } catch(e) {}

  var form = document.getElementById('contactForm'), note = document.getElementById('formNote');
  if(!form || !note) return;
  if(form.elements.source_page){ form.elements.source_page.value = window.location.href; }

  function fieldValue(name){
    var el = form.elements[name];
    if(!el) return '';
    return String(el.value || '').trim();
  }

  function isEmail(v){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    note.className = 'form-note full';

    if(form.elements._gotcha && form.elements._gotcha.value){
      return;
    }

    var required = ['firstname','lastname','email','company','website','jobtitle','company_size','annualrevenue','primary_focus','estimated_budget','target_timeline','message'];
    var bad = [];
    required.forEach(function(name){
      var el = form.elements[name];
      if(!el) return;
      var val = String(el.value || '').trim();
      var ok = val !== '' && (name !== 'email' || isEmail(val));
      el.classList.toggle('bad', !ok);
      if(!ok) bad.push(el);
    });
    if(form.elements.phone){
      var phoneVal = String(form.elements.phone.value || '').trim();
      var phoneOk = phoneVal === '' || phoneVal.replace(/\D/g,'').length >= 7;
      form.elements.phone.classList.toggle('bad', !phoneOk);
      if(!phoneOk) bad.push(form.elements.phone);
    }
    if(bad.length){
      note.textContent = 'Please fill in every required field with valid details. Phone, How did you find us, and the AI prompt are optional.';
      note.classList.add('err');
      bad[0].focus();
      return;
    }

    var service = form.elements.service ? form.elements.service.value : 'General';
    var sourcePage = tags.source || fieldValue('source_page') || window.location.href;
    var summary = [
      fieldValue('message'),
      '',
      '--- Qualification summary ---',
      'Primary Focus: ' + fieldValue('primary_focus'),
      'Estimated Budget: ' + fieldValue('estimated_budget'),
      'Target Timeline: ' + fieldValue('target_timeline')
    ];
    var foundUs = fieldValue('how_did_you_find_us');
    if(foundUs){ summary.push('How did you find us: ' + foundUs); }
    var aiPrompt = fieldValue('ai_prompt');
    if(aiPrompt){ summary.push('AI prompt: ' + aiPrompt); }
    summary.push(
      'Originating Article/Page: ' + sourcePage,
      'Service: ' + service
    );
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','referrer'].forEach(function(k){
      if(tags[k]) summary.push(k + ': ' + tags[k]);
    });

    var hutk = cookieValue('hubspotutk');
    var context = {
      pageUri: window.location.href,
      pageName: document.title
    };
    if(hutk) context.hutk = hutk;

    var payload = {
      fields: [
        { objectTypeId: '0-1', name: 'firstname', value: fieldValue('firstname') },
        { objectTypeId: '0-1', name: 'lastname', value: fieldValue('lastname') },
        { objectTypeId: '0-1', name: 'email', value: fieldValue('email') },
        { objectTypeId: '0-1', name: 'company', value: fieldValue('company') },
        { objectTypeId: '0-1', name: 'website', value: fieldValue('website') },
        { objectTypeId: '0-1', name: 'jobtitle', value: fieldValue('jobtitle') },
        { objectTypeId: '0-1', name: 'company_size', value: fieldValue('company_size') },
        { objectTypeId: '0-1', name: 'annualrevenue', value: fieldValue('annualrevenue') },
        { objectTypeId: '0-1', name: 'message', value: summary.join('\n') }
      ],
      context: context
    };
    if(fieldValue('phone')){
      payload.fields.splice(3, 0, { objectTypeId: '0-1', name: 'phone', value: fieldValue('phone') });
    }

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.style.opacity = '0.6';
    note.textContent = 'Sending...';

    fetch(HUBSPOT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function(res){
        if(!res.ok){ throw new Error('bad response'); }
        try {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event:'generate_lead', lead_service:service, lead_page:window.location.pathname, lead_source: tags.source || '' });
          if(typeof window.gtag === 'function'){ window.gtag('event','generate_lead',{ lead_service:service }); }
        } catch(e) {}
        form.reset();
        note.textContent = 'Thanks, your details are in. Taking you to the next step...';
        note.classList.add('ok');
        setTimeout(function(){ window.location.href = '/thanks/?service=' + encodeURIComponent(service); }, 400);
      })
      .catch(function(){
        note.innerHTML = 'Something went wrong sending that. Please try again, or email me at <a href="mailto:taimoor@syedco.com">taimoor@syedco.com</a>.';
        note.classList.add('err');
        btn.disabled = false; btn.style.opacity = '';
      });
  });
})();
