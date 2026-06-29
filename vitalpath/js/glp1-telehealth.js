$(function () {
  'use strict';

  // Nav shadow on scroll
  var $nav = $('#mainNav');
  $(window).on('scroll.nav', function () {
    $nav.toggleClass('scrolled', $(this).scrollTop() > 24);
  });

  // Smooth scroll
  $('a[href^="#"]').not('[data-bs-toggle],[data-bs-target],[data-bs-slide],[data-bs-slide-to]').on('click', function (e) {
    var id = $(this).attr('href');
    if (id === '#') return;
    var $t = $(id);
    if (!$t.length) return;
    e.preventDefault();
    var offset = $nav.outerHeight() + 16;
    $('html,body').animate({ scrollTop: $t.offset().top - offset }, 380);
    // close mobile nav
    var bsCol = bootstrap.Collapse.getInstance($('#navContent')[0]);
    if (bsCol) bsCol.hide();
  });

  // Phone formatting
  $('#phone').on('input', function () {
    var d = $(this).val().replace(/\D/g, '').substring(0, 10);
    var out = '';
    if (d.length > 0) out = '(' + d.substring(0, 3);
    if (d.length >= 4) out += ') ' + d.substring(3, 6);
    if (d.length >= 7) out += '-' + d.substring(6, 10);
    $(this).val(out);
  });

  // Form validation
  var rules = {
    firstName: function (v) { return v.trim().length >= 2; },
    lastName:  function (v) { return v.trim().length >= 2; },
    email:     function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
    phone:     function (v) { return /^\(\d{3}\) \d{3}-\d{4}$/.test(v); }
  };

  function validate(id) {
    var $el = $('#' + id);
    var ok = rules[id] ? rules[id]($el.val() || '') : true;
    $el.toggleClass('is-invalid', !ok);
    return ok;
  }

  $.each(rules, function (id) {
    $('#' + id).on('blur', function () { validate(id); });
  });

  $('#consultForm').on('submit', function (e) {
    e.preventDefault();
    var ok = $.map(rules, function (_, id) { return validate(id); })
                .every(Boolean);
    var $chk = $('#consent');
    if (!$chk.prop('checked')) { $chk.addClass('is-invalid'); ok = false; }
    else { $chk.removeClass('is-invalid'); }
    if (!ok) {
      $(this).find('.is-invalid').first().trigger('focus');
      return;
    }
    var $btn = $('#submitBtn');
    $btn.prop('disabled', true).html('Submitting&hellip;').css('opacity', '.7');
    setTimeout(function () {
      $('#consultForm').fadeOut(300, function () {
        $('#formSuccess').fadeIn(300).attr('tabindex', '-1').trigger('focus');
      });
    }, 1100);
  });

  // Intersection observer (fade-up)
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          $(entry.target).addClass('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    $('.fade-up').each(function () { io.observe(this); });
  } else {
    $('.fade-up').addClass('visible');
  }

  // Testimonial carousel: pause on hover/focus
  var $car = $('#testCarousel');
  if ($car.length) {
    new bootstrap.Carousel($car[0], { interval: 6000, ride: 'carousel', pause: 'hover' });
    $car.on('keydown', function (e) {
      var c = bootstrap.Carousel.getInstance(this);
      if (e.key === 'ArrowLeft') c.prev();
      if (e.key === 'ArrowRight') c.next();
    });
  }

  // Reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('.fade-up').addClass('visible');
    $('html').css('scroll-behavior', 'auto');
  }
});
