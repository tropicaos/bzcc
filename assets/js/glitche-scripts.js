$(function () {
	'use strict';

	// BFCache habilitado: preserva cache de volta/avanço do navegador

	/* Set full height in blocks */
	var width = $(window).width();
	var height = $(window).height();

	/* Preloader & Page Initialization */
	function initPage() {
		if ($('body').hasClass('page-initialized')) return;
		$('body').addClass('page-initialized loaded').removeClass('scroll_hidden');
		$('.preloader').addClass('done').hide();

		/* Typed subtitle */
		if ($('.typing-subtitle').length && $('.typed-subtitle').length) {
			$('.typed-subtitle').typed({
				stringsElement: $('.typing-subtitle'),
				loop: true
			});
		}
		/* Typed breadcrumbs */
		if ($('.typing-bread').length && $('.typed-bread').length) {
			$('.typed-bread').typed({
				stringsElement: $('.typing-bread'),
				showCursor: false
			});
		}

		/* One Page Nav */
		const url_hash = location.hash;
		if (url_hash.indexOf('#section-') === 0) {
			const sectionElem = $(url_hash);
			if (sectionElem.length) {
				$('html, body').animate({ scrollTop: sectionElem.offset().top - 70 }, 300);
			}
		}
	}

	initPage();
	$(window).on('load', initPage);

	/*Menu mobile*/
	$('header').on('click', '.menu-btn', function(e){
		e.preventDefault();
		$('header').toggleClass('active');
		$('body').toggleClass('menu-open');
		var expanded = $('header').hasClass('active');
		$(this).attr('aria-expanded', expanded);
	});

	/* Fechar menu mobile ao clicar em um link */
	$('header .top-menu').on('click', 'a', function(){
		if ($('header').hasClass('active')) {
			$('header').removeClass('active');
			$('body').removeClass('menu-open');
			$('.menu-btn').attr('aria-expanded', 'false');
		}
	});
	
	/* Hide mouse button on scroll */
	$(window).scroll(function(){
		if ($(this).scrollTop() >= 1 /*$('#blue_bor').offset().top*/) {
			$('.mouse_btn').fadeOut();
		}
		else {
			$('.mouse_btn').fadeIn();
		}
	});
	
	/* On click mouse button, page scroll down */
	$('.section').on('click', '.mouse_btn', function(){
		$('body,html').animate({
			scrollTop: $('.section.started').outerHeight() || $(window).height()
		}, 800);
	});
	
	$('body').on({
		mouseenter: function () {
			$(this).addClass('glitch-active');
		},
		mouseleave: function () {
			$(this).removeClass('glitch-active');
		}
	}, '.saibamais-button.glitch-effect');
	
	/* Validate contact form */
	if ($.fn.validate && $("#cform").length) {
		$("#cform").validate({
			rules: {
				name: {
					required: true
				},
				message: {
					required: true
				},
				email: {
					required: true,
					email: true
				}
			},
			success: "valid",
			submitHandler: function() {
				return true;
				$("#cform").find('input[type="text"], input[type="email"], input[type="tel"], textarea').val('');
			}
		});
	}
	
	/* Initialize masonry items - Clients */
	var $container_clients = $('.section.clients .box-items');
	if ($.fn.isotope && $container_clients.length) {
		$container_clients.isotope({
			itemSelector: '.box-item',
			percentPosition: true
		});
		$container_clients.imagesLoaded().progress(function() {
			$container_clients.isotope('layout');
		});
		$container_clients.find('img').on('load', function() {
			$container_clients.isotope('layout');
		});
	}

	/* Initialize masonry items - Blog */
	var $container_blog = $('.section.blog .box-items');
	if ($.fn.isotope && $container_blog.length) {
		$container_blog.isotope({
			itemSelector: '.box-item',
			percentPosition: true
		});
		$container_blog.imagesLoaded().progress(function() {
			$container_blog.isotope('layout');
		});
		$container_blog.find('img').on('load', function() {
			$container_blog.isotope('layout');
		});
	}
	
	/*
		Initialize portfolio items
	*/
	var $container = $('.section.works .box-items');
	if ($.fn.isotope && $container.length) {
		$container.isotope({
			itemSelector: '.box-item',
			percentPosition: true
		});
		$container.imagesLoaded().progress(function() {
			$container.isotope('layout');
		});
		$container.find('img').on('load', function() {
			$container.isotope('layout');
		});
	}

	/*
		Filter items on button click
	*/
	$('.filters').on( 'click', '.btn-group', function() {
		var filterValue = $(this).find('input').val();
		$container.isotope({ filter: filterValue });
		$('.filters .btn-group label').removeClass('glitch-effect');
		$(this).find('label').addClass('glitch-effect');
	});
	
	if ($.fn.magnificPopup) {
	/*
		Gallery popup
	*/
	if(/\.(?:jpg|jpeg|gif|png)$/i.test($('.gallery-item:first a').attr('href'))){
		$('.gallery-item a').magnificPopup({
			gallery: {
				enabled: true
			},
			type: 'image',
			closeBtnInside: false,
			mainClass: 'mfp-fade'
		});
	}

	/*
		Media popup
	*/
	$('.has-popup-media').magnificPopup({
		type: 'inline',
		overflowY: 'auto',
		closeBtnInside: true,
		mainClass: 'mfp-fade'
	});

	/*
		Image popup
	*/
	$('.has-popup-image').magnificPopup({
		type: 'image',
		closeOnContentClick: true,
		mainClass: 'mfp-fade',
		image: {
			verticalFit: true
		}
	});
	
	/*
		Video popup
	*/
	$('.has-popup-video').magnificPopup({
		disableOn: 700,
		type: 'iframe',
		iframe: {
            patterns: {
                youtube_short: {
                  index: 'youtu.be/',
                  id: 'youtu.be/',
                  src: 'https://www.youtube.com/embed/%id%?autoplay=1'
                }
            }
        },
		removalDelay: 160,
		preloader: false,
		fixedContentPos: false,
		mainClass: 'mfp-fade',
		callbacks: {
			markupParse: function(template, values, item) {
				template.find('iframe').attr('allow', 'autoplay');
			}
		}
	});
	
	/*
		Music popup
	*/
	$('.has-popup-music').magnificPopup({
		disableOn: 700,
		type: 'iframe',
		removalDelay: 160,
		preloader: false,
		fixedContentPos: false,
		mainClass: 'mfp-fade'
	});

	/*
		Gallery popup
	*/
	$('.has-popup-gallery').on('click', function() {
        var gallery = $(this).attr('href');
    
        $(gallery).magnificPopup({
            delegate: 'a',
            type:'image',
            closeOnContentClick: false,
            mainClass: 'mfp-fade',
            removalDelay: 160,
            fixedContentPos: false,
            gallery: {
                enabled: true
            }
        }).magnificPopup('open');

        return false;
	});
	
		/*
    Documentos/Writing popup
*/
	$('.has-popup-writing').magnificPopup({
		type: 'inline',
		overflowY: 'auto',
		closeBtnInside: true,
		mainClass: 'mfp-fade',
		callbacks: {
			open: function() {
				$('.ion').addClass('ion-document-text'); // Ícone de documento
			}
		}
	});
	
	/*
		Games popup
	*/
	$('.has-popup-game').magnificPopup({
		disableOn: 700,
		type: 'iframe',
		iframe: {
			patterns: {
				itch_io: {
					index: 'itch.io/',
					id: 'itch.io/',
					src: 'https://%id%?autoplay=true'
				}
			}
		},
		removalDelay: 160,
		preloader: false,
		fixedContentPos: false,
		mainClass: 'mfp-fade',
		callbacks: {
			open: function() {
				$('.ion').addClass('ion-joystick'); // Ícone de jogo
			}
		}
	});
	
	}

	/* Resize function */
	$(window).resize(function() {
		var width = $(window).width();
		var height = $(window).height();

		/* Dotted Skills Line On Resize Window */
		var skills_dotted = $('.skills-list.dotted .progress');
		var skills_dotted_w = skills_dotted.width();
		if(skills_dotted.length){
			skills_dotted.find('.percentage .da').css({'width':skills_dotted_w+1});
		}
	});

	/*
		Dotted Skills Line
	*/

	function skills(){
		var skills_dotted = $('.skills.dotted .progress');
		var skills_dotted_w = skills_dotted.width();
		if(skills_dotted.length){
			skills_dotted.append('<span class="dg"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></span>');
			skills_dotted.find('.percentage').append('<span class="da"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></span>');
			skills_dotted.find('.percentage .da').css({'width':skills_dotted_w});
		}
	}
	setTimeout(skills, 1000);

	/*
		Circle Skills Line
	*/

	var skills_circles = $('.skills.circles .progress');
	if(skills_circles.length){
		skills_circles.append('<div class="slice"><div class="bar"></div><div class="fill"></div></div>');
	}

	/*
		Social Share
	*/
	if ($.fn.rrssb && $('.social-share').length) {
		$('.social-share').rrssb({
			title: $('.social-share').data('title'),
			url: $('.social-share').data('url')
		});
	}
	
	/*
		Sidebar Show/Hide
	*/
	$('header').on('click', '.sidebar_btn', function(){
		$('.s_overlay').fadeIn();
		$('.content-sidebar').addClass('active');
		$('body').addClass('scroll_hidden');
		
		return false;
	});
	$('.content-sidebar, .container').on('click', '.close, .s_overlay', function(){
		$('.s_overlay').fadeOut();
		$('.content-sidebar').removeClass('active');
		$('body').removeClass('scroll_hidden');
		// Restaurar a barra de rolagem quando a sidebar é fechada
		$('html, body').css({
			overflow: '',
			height: ''
		});
	});

	/*
		Widget Title
	*/
	$('.widget-title').wrapInner('<span class="widget-title-span"></span>');

	/*
		Search
	*/
	if (typeof SimpleJekyllSearch === 'function' && document.getElementById('search-input')) {
		SimpleJekyllSearch({
			searchInput: document.getElementById('search-input'),
			resultsContainer: document.getElementById('results-container'),
			json: '/search.json'
		});
	}

	document.addEventListener("scroll", function () {
		let scrollTop = window.scrollY;
		let heroImage = document.querySelector(".hero-image.parallax");
	  
		if (heroImage) {
			heroImage.style.transform = `translateY(${scrollTop * 0.3}px)`;
		}
	});



	/* Smooth scroll para seções de âncora; links comuns navegam imediatamente */
	$('header .top-menu, .typed-bread').on('click', 'a', function(e){
		var link = $(this).attr('href');
		if(link && link.indexOf('#section-') == 0){
			e.preventDefault();
			if(!$('body').hasClass('home')){
				location.href = '/' + link;
				return;
			}

			$('body, html').animate({scrollTop: $(link).offset().top - 110}, 400);
			if($('header').hasClass('active')){
				$('.menu-btn').trigger('click');
			}
		}
	});

});



