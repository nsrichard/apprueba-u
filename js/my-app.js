// Initialize your app
var myApp = new Framework7();

var $$ = Dom7;

var leftView  = myApp.addView('.panel-left', {
});
var mainView  = myApp.addView('.view-main', {
    dynamicNavbar: true
});
var rightView  = myApp.addView('.panel-right', {
});


window.addEventListener("contextmenu", function(e) { e.preventDefault(); })
window.onbeforeunload = function () {};

document.onkeydown = function (e) {
    e = e || window.event;//Get event
    if (e.ctrlKey) {
        e.preventDefault();     
        e.stopPropagation();
    }
};


//var ApiServer = 'http://localhost/appprobar_admin/public/'; 
var ApiServer = 'https://approbar.rplc.us/public/';

var ModalLoad = myApp.photoBrowser({
	zoom: 400,
	photos: ['img/load.gif'],
	type: 'popup',
	navbar: false,
	toolbar: false
});


$(document).on('click', 'img.gallery', function(event) {
	var img = $(this).attr('src');
	var myPhotoBrowser = myApp.photoBrowser({
		zoom: 400,
		photos: [img],
		type: 'popup',
		navbar: true,
		toolbar: false,
		theme: 'dark',
		backLinkText: 'Cerrar',
		ofText: 'de'
	});   
	myPhotoBrowser.open();
});

var resetDialogs = function(){
	alertify.set({
		labels : {
			ok     : "Aceptar",
			cancel : "Cancelar"
		},
		delay : 2000,
		buttonReverse : false,
		buttonFocus   : "ok"
	});
}

var Aleatorios = function(limite, rango){
	var arr = []
	while (arr.length < limite){
		var randomnumber = Math.ceil(Math.random() * rango)
		var found = false;
		for (var i = 0; i < arr.length; i++){
			if (arr[i] == randomnumber){
				found = true;
				break
			}
		}
		if(!found){
			arr[arr.length]=randomnumber;
		}
	}
	return arr;
}

var preguntas = [];
var indice = 0;
var tiempo = { hora: 0, minuto: 0, segundo: 0 };
var tiempo_corriendo = null;

var borrarPreguntas = function(){
	$.each(preguntas, function(index){
		$.each(this.respuestas, function(index2){
			this.respondido = 0;
		});
	});
}

var mostrarPregunta = function(dir){

	indice = indice + dir;
	if (indice < 0){
		indice = 0;
	}
	if (indice > preguntas.length){
		indice = preguntas.length - 1;
	}

	$('#respuestas ul li').each(function(index){
		$(this).hide();
		$(this).find('input').val(0);
		$(this).find('input').prop('checked', false);
		$(this).find('.item-title').html('');
	});
	$('#num-pregunta').html( '');
	$('#titulo-area').html('');
	$('#pregunta').html('');


	$('#atras, #siguiente').show();

	if (indice == 0){
		$('#atras').hide();
	}
	if (indice == preguntas.length - 1){
		$('#siguiente').hide();
	}

	$('.preg-status').removeClass('btn-active');
	$('.preg-status:eq(' + indice + ')').addClass('btn-active');

	$('#num-pregunta').html( 'Pregunta Nº ' + (indice + 1) + ' [' + preguntas[indice].area + ']');
	$('#titulo-area').html(preguntas[indice].area);

	$('#pregunta').html( preguntas[indice].pregunta );

	var incisos = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
	$.each(preguntas[indice].respuestas, function(index){
		var respondido = false;
		if (this.respondido == 1 ){
			respondido = true;
		}
		var color = 'none';
		if (this.correcto == 1 && $('#mostrar-respuestas').is(':checked')){
			color = '#9DF199';
		}
		$('#respuestas ul li:nth-child(' + (index + 1) + ')').find('input').val( this.correcto );
		$('#respuestas ul li:nth-child(' + (index + 1) + ')').find('input').prop('checked', respondido);
		$('#respuestas ul li:nth-child(' + (index + 1) + ')').find('.item-title').html( incisos[index] + ") " + this.respuesta );
		$('#respuestas ul li:nth-child(' + (index + 1) + ')').show().css('background', color);
	});

}

$('input[name=opcion]').on('change', function(){

	$('.preg-status:eq(' + indice + ')').removeClass('color-gray').removeClass('active').addClass('button-fill');

	$('#respuestas ul li').each(function(index){
		if(typeof preguntas[ indice ].respuestas[index] != 'undefined'){
			if ( $(this).find('input').is(':checked') == true){
				preguntas[ indice ].respuestas[index].respondido = 1;
			} else {
				preguntas[ indice ].respuestas[index].respondido = 0; // reset
			}
		}
	});

});

$('.preg-status').on('click', function(e){
	indice = $(this).html() - 1 ;
	mostrarPregunta(0);
});

$('#atras').on('click', function(){
	mostrarPregunta(-1);
});

$('#siguiente').on('click', function(){
	mostrarPregunta(1);
});


$(document).on('click', '#iniciar-simulador', function(){
	if ($('#codigo-postulante').val() == ''){
		alertify.alert("Intruduce un código antes de continuar");
		$('#codigo-postulante').focus();
	} else {
		IniciarSimulador();
	}
});

$('#cancelar-similador').on('click', function (ev) {
  	resetDialogs();
	alertify.confirm( '&iquest;Cancelar examen?' , function (e) {
		if (e) {
			cronometro(false);
			preguntas = [];
			indice = 0;
			tiempo = { hora: 0, minuto: 0, segundo: 0 };
			tiempo_corriendo = null;
			$("#hour").text('00');
			$("#minute").text('00');
			$("#second").text('00');
			myApp.closeModal('.popup-simulador');
		}
	});
});

var verificarRespondido = function(respuestas){
	var contador = 0;
	$.each(respuestas, function(index) {
		if (this.respondido == 1){
			contador++;
		}
	});
	return contador;
}

$('#terminar').on('click', function (ev) {
	resetDialogs();

	var sin_responder = 0;
	$.each(preguntas, function(index) {
		if (verificarRespondido(this.respuestas) == 0){
			sin_responder++;
		}
	});

	if (sin_responder > 0){
		alertify.confirm( 'No respondió ' + sin_responder + ' preguntas, &iquest;Desea terminar el examen?' , function (e) {
			if (e) {
				cronometro(false);
				MostrarResultados();
			}
		});	
	} else {
		alertify.confirm( '&iquest;Terminar examen?' , function (e) {
			if (e) {
				cronometro(false);
				MostrarResultados();
			}
		});	
	}

	
});

var MostrarResultados = function(){

	var total = preguntas.length;
	var correctos_total = 0;
	var correctos_lel = 0;
	var correctos_bio = 0;
	var correctos_ess = 0;
	var correctos_fia = 0;
	var correctos_mat = 0;
	var correctos_qui = 0;
	var correctos_fis = 0;
	var correctos_ing = 0;
	var correctos_psi = 0;
	var correctos_com = 0;
	var lel_total = 0;
	var bio_total = 0;
	var ess_total = 0;
	var fia_total = 0;
	var mat_total = 0;
	var qui_total = 0;
	var fis_total = 0;
	var ing_total = 0;
	var psi_total = 0;
	var com_total = 0;
	var lel_pond = 0;
	var bio_pond = 0;
	var ess_pond = 0;
	var fia_pond = 0;
	var mat_pond = 0;
	var qui_pond = 0;
	var fis_pond = 0;
	var ing_pond = 0;
	var psi_pond = 0;
	var com_pond = 0;
	$.each(preguntas, function(index) {
		var preg = this;
		var correcto = false;
		$.each(preg.respuestas, function(index2) {
			if (this.correcto == 1 && this.respondido == 1){
				correcto = true;
			}
		});

		if (correcto == true){
			correctos_total++;
		}
		switch (preg.area2){
			case "lel":
				lel_pond = preg.ponderacion;
				lel_total++;
				if (correcto == true){
					correctos_lel++;
				}
				break;
			case "ess":
				ess_total++;
				ess_pond = preg.ponderacion;
				if (correcto == true){
					correctos_ess++;
				}
				break;
			case "fia":
				fia_total++;
				fia_pond = preg.ponderacion;
				if (correcto == true){
					correctos_fia++;
				}
				break;
			case "bio":
				bio_total++;
				bio_pond = preg.ponderacion;
				if (correcto == true){
					correctos_bio++;
				}
				break;
			case "mat":
				mat_total++;
				mat_pond = preg.ponderacion;
				if (correcto == true){
					correctos_mat++;
				}
				break;
			case "qui":
				qui_total++;
				qui_pond = preg.ponderacion;
				if (correcto == true){
					correctos_qui++;
				}
				break;
			case "psi":
				psi_total++;
				psi_pond = preg.ponderacion;
				if (correcto == true){
					correctos_psi++;
				}
				break;
			case "ing":
				ing_total++;
				ing_pond = preg.ponderacion;
				if (correcto == true){
					correctos_ing++;
				}
				break;
			case "com":
				com_total++;
				com_pond = preg.ponderacion;
				if (correcto == true){
					correctos_com++;
				}
				break;
			default:
				fis_total++;
				fis_pond = preg.ponderacion;
				if (correcto == true){
					correctos_fis++;
				}
				break;
		}
		
	});

	var html = '<p class="DOCUMENTO ParaOverride-1"><span class="Estilos-12 CharOverride-1" id="titulo-area">Resultados</p>';

	if (lel_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Lenguaje y Literatura: ' + correctos_lel + '/' + lel_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Lenguaje y Literatura: ' + correctos_lel + '/' + lel_total + ' [' + (correctos_lel * lel_pond / 100).toFixed(2) + '%]</p>';
	}
	if (ess_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Estudios Sociales: ' + correctos_ess + '/' + ess_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Estudios Sociales: ' + correctos_ess + '/' + ess_total + ' [' + (correctos_ess * ess_pond / 100).toFixed(2) + '%]</p>';
	}
	if (fia_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Filosof&iacute;a: ' + correctos_fia + '/' + fia_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Filosof&iacute;a: ' + correctos_fia + '/' + fia_total + ' [' + (correctos_fia * fia_pond / 100).toFixed(2) + '%]</p>';
	}
	if (bio_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Biolog&iacute;a: ' + correctos_bio + '/' + bio_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Biolog&iacute;a: ' + correctos_bio + '/' + bio_total + ' [' + (correctos_bio * bio_pond / 100).toFixed(2) + '%]</p>';
	}
	if (mat_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Matem&aacute;tica: ' + correctos_mat + '/' + mat_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Matem&aacute;tica: ' + correctos_mat + '/' + mat_total + ' [' + (correctos_mat * mat_pond / 100).toFixed(2) + '%]</p>';
	}
	if (fis_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">F&iacute;sica: ' + correctos_fis + '/' + fis_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">F&iacute;sica: ' + correctos_fis + '/' + fis_total + ' [' + (correctos_fis * fis_pond / 100).toFixed(2) + '%]</p>';
	}
	if (qui_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Qu&iacute;mica: ' + correctos_qui + '/' + qui_total + '</p>';
		//html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Qu&iacute;mica: ' + correctos_qui + '/' + qui_total + ' [' + (correctos_qui * qui_pond / 100).toFixed(2) + '%]</p>';
	}
	if (psi_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Psicologia: ' + correctos_psi + '/' + psi_total + '</p>';
	}
	if (ing_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Ingles: ' + correctos_ing + '/' + ing_total + '</p>';
	}
	if (com_total > 0){
		html += '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Computacion: ' + correctos_com + '/' + com_total + '</p>';
	}
	
	html += '<p><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Total: ' + correctos_total + '/' + total + '</p>';
	//html += '<p><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Total: ' + correctos_total + '/' + total + '[' + ((correctos_lel * lel_pond) + (correctos_ess * ess_pond) + (correctos_fia * fia_pond) + (correctos_bio * bio_pond) + (correctos_mat * mat_pond) + (correctos_fis * fis_pond) + (correctos_qui * qui_pond)).toFixed(2) + '%]</p>';
	html += '<p><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="TITULOO">Tiempo empleado: ' + $('#hour').text() + ':' + $('#minute').text() + ':' + $('#second').text() + '</p>';


	preguntas = [];
	indice = 0;
	tiempo = { hora: 0, minuto: 0, segundo: 0 };
	tiempo_corriendo = null;

	$("#hour").text('00');
	$("#minute").text('00');
	$("#second").text('00');
		
	alertify.alert(html);
	myApp.closeModal('.popup-simulador');
}

var IniciarSimulador = function() {

	//myApp.popup('.popup-load');
	$('.loader-all').show();

	$('#titulo-simulador').html( $('input[name=area]:checked').parent().find('.item-title').html() );

	$('#respuestas ul li').each(function(index){
		$(this).hide();
	});

	preguntas = [];

	var id_area = $('input[name=area]:checked').val();
	//var codigo = window.localStorage.getItem("codigo");
	var key = '';

	$.ajax({
		url: ApiServer + 'admin/api/get',
		type: 'POST',
		dataType: 'json',
		data: {id_area : id_area, key: key},
		success: function(data) {
			//myApp.closeModal('.popup-load');
			$('.loader-all').hide();
			
			preguntas = data;
			if (preguntas.length > 0){

				$('#materia-1-titulo').html("");
				$('#materia-2-titulo').html("");
				$('#materia-3-titulo').html("");
				$('#materia-4-titulo').html("");
				$('#materia-5-titulo').html("");

				$('.preg-status').attr('class', 'preg-status button color-gray');

				borrarPreguntas();
				mostrarPregunta(0);
				cronometro(true);
				myApp.popup('.popup-simulador');
			} else {
				alertify.alert("No se puede iniciar el simulador, intente más tarde");
			}
			
		},
		error: function(xhr, status, err) {
			//myApp.closeModal('.popup-load');
			$('.loader-all').hide();
			alertify.alert("Ocurrio un error al conectar a la red, intente más tarde");
		}
	});
	
}

var cronometro = function(iniciar){
	if ( iniciar == true ){                   
	    tiempo_corriendo = setInterval(function(){
	        tiempo.segundo++;
	        if(tiempo.segundo >= 60){
	            tiempo.segundo = 0;
	            tiempo.minuto++;
	        }      
	        if(tiempo.minuto >= 60){
	            tiempo.minuto = 0;
	            tiempo.hora++;
	        }
	        $("#hour").text(tiempo.hora < 10 ? '0' + tiempo.hora : tiempo.hora);
	        $("#minute").text(tiempo.minuto < 10 ? '0' + tiempo.minuto : tiempo.minuto);
	        $("#second").text(tiempo.segundo < 10 ? '0' + tiempo.segundo : tiempo.segundo);

	        if ($('#contra-reloj').is(':checked')){
	        	if (tiempo.minuto >= 60){
	        		cronometro(false);
	        		alertify.confirm( 'Tiempo concluido' , function (e) {
						MostrarResultados();
					});	
	        	}
	        }
	    }, 1000);
	} else {
	    clearInterval(tiempo_corriendo);
	}
}

$('#mostrar-respuestas').change(function(){
	mostrarPregunta(0);
});


var SetKeyGCM = function(idgcm){
	window.localStorage.setItem("idgcm", idgcm);
}


var AccionPush = function(action){
	/*
	if (action == 'delete'){
		BorrarDatos();
	} else if (action == 'updatenews'){
		CargarNoticias();
		$('.counter-noticia').html( parseInt($('.counter-noticia').html()) + 1).show();
		ContarNotificaciones();
	} else if (action == 'updatedata'){
		CargarPostulante();
	} else if (action == 'updateplace'){
		CargarPostulante();
		$('.counter-lugar').html( parseInt($('.counter-lugar').html()) + 1).show();
		ContarNotificaciones();
	} else if (action == 'updateresult'){
		CargarPostulante();
		$('.counter-resultado').html( parseInt($('.counter-resultado').html()) + 1).show();
		ContarNotificaciones();
	} else if (action == 'updatemessage'){
		CargarMensajes();
		$('.counter-mensaje').html( parseInt($('.counter-mensaje').html()) + 1).show();
		ContarNotificaciones();
	}
	*/
}

$('.loader-all').hide();