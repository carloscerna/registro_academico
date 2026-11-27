// Variables globales para la gestión de Nivel / Modalidad
var codigo_annlectivo = "";
var codigo_modalidad = "";
var Id_Editar_Eliminar = 0;
var accion = "";

// INICIO DE LA FUNCION PRINCIPAL.
$(function(){

    var miselectAnn = $("#lstAnnLectivoNivel");
    var miselectNivel = $("#lstNivelNivel");
    var miselectServicio = $("#lstServicioEducativoNivel");
    
    // 1. Cargar Año Lectivo al iniciar
    cargarOpciones(miselectAnn, "includes/cargar-ann-lectivo.php");

    // 2. Cuando cambia el Año Lectivo, cargar Niveles (con respaldo activo) y Servicio Educativo
    miselectAnn.change(function() {
        let idAnnLectivo = $(this).val();
        $('#listaContenidoModalidad').empty();

        if (idAnnLectivo !== "00" && idAnnLectivo !== "") {
            // Carga los niveles (utiliza bachillerato_ciclo como respaldo si no hay organizados)[cite: 1]
            cargarOpcionesDependiente(miselectNivel, "includes/cargar-bachillerato.php", { 
                annlectivo: idAnnLectivo, 
                permitir_respaldo: 1 
            });

            // Cargar Servicio Educativo
            cargarOpciones(miselectServicio, "includes/cargar-servicio-educativo.php");
        } else {
            miselectNivel.empty().append("<option value='00'>Seleccionar...</option>");
            miselectServicio.empty().append("<option value='00'>Seleccionar...</option>");
        }
    });

    // 3. Cuando cambia el Nivel, puedes agregar lógica dependiente adicional si lo requieres
    miselectNivel.change(function() {
        let idNivel = $(this).val();
        let idAnnLectivo = miselectAnn.val();

        if (idNivel !== "00" && idNivel !== "") {
            // Ejemplo de llamada dependiente si el servicio educativo depende del nivel seleccionado
            cargarOpcionesDependientePorDescripcion(miselectServicio, "includes/cargar-servicio-educativo.php", { 
                annlectivo: idAnnLectivo, 
                modalidad: idNivel 
            });
        } else {
            miselectServicio.empty().append("<option value='00'>Seleccionar...</option>");
        }
    });

    // Limpiar pestaña al hacer clic en el Tab correspondiente
    $("#NavOrganizacionAsignacion ul.nav > li > a").on("click", function () {
        var TextoTab = $(this).text().trim();
        if (TextoTab === "Nivel") {
            $('#listaContenidoModalidad').empty();
            $("#lstAnnLectivoNivel").val('00');
            $("#lstNivelNivel").empty().append("<option value='00'>Seleccionar...</option>");
            $("#lstServicioEducativoNivel").empty().append("<option value='00'>Seleccionar...</option>");
        }
    });

    // ACTIVAR Y DESACTIVAR CHECKBOX DE LA TABLA
    $("#checkBoxAllModalidad").on("change", function () {
        $("#listadoContenidoModalidad tbody input[type='checkbox'].case").prop("checked", this.checked);
    });
    
    $("#listadoContenidoModalidad tbody").on("change", "input[type='checkbox'].case", function () {
        if ($("#listadoContenidoModalidad tbody input[type='checkbox'].case").length == $("#listadoContenidoModalidad tbody input[type='checkbox'].case:checked").length) {
            $("#checkBoxAllModalidad").prop("checked", true);
        } else {
            $("#checkBoxAllModalidad").prop("checked", false);
        }
    });	

    // ACCIÓN BUSCAR NIVEL
    $('#goBuscarNivel').on('click', function(){
        codigo_annlectivo = $("#lstAnnLectivoNivel").val();
        accion = 'BuscarModalidad'; // Se mantiene el case del backend PHP[cite: 4]

        if (!codigo_annlectivo || codigo_annlectivo == "00") {
            Swal.fire({
                icon: 'warning',
                title: 'Campo Requerido',
                text: 'Debe Seleccionar un Año Lectivo para Buscar.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }

        $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", { 
            accion: accion, 
            codigo_annlectivo: codigo_annlectivo 
        }, function(response) {
            if (response.respuesta === true) {
                toastr["info"]('Registros Encontrados', "Sistema");
            } else {
                toastr["warning"]('Registros No Encontrados', "Sistema");
            }
            $('#listaContenidoModalidad').empty().append(response.contenido);
        }, "json");
    });

    // ACCIÓN GUARDAR NIVEL
    $('#goGuardarNivel').on('click', function(){
        codigo_annlectivo = $("#lstAnnLectivoNivel").val();
        codigo_modalidad = $("#lstNivelNivel").val(); // Usando lstNivelNivel unificado
        var codigo_servicio = $("#lstServicioEducativoNivel").val();
        
        accion = 'GuardarModalidad'; // Se mantiene el case del backend PHP[cite: 4]

        if (!codigo_annlectivo || codigo_annlectivo == "00") {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Debe Seleccionar un Año Lectivo para Guardar.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }
        if (!codigo_modalidad || codigo_modalidad == "00") {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Debe Seleccionar un Nivel para Guardar.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }
        if (!codigo_servicio || codigo_servicio == "00") {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Debe Seleccionar un Servicio Educativo para Guardar.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }

        $('#FormNivelNivel').submit();
    });

    // ELIMINAR REGISTRO DESDE LA TABLA
    $('body').on('click', '#listaContenidoModalidad a', function (e) {
        e.preventDefault();
        
        Id_Editar_Eliminar = $(this).attr('href');
        var accion_ok = $(this).attr('data-accion');

        if (accion_ok == 'EliminarModalidad') {
            Swal.fire({
                title: '¿Qué desea hacer?',
                text: '¡Eliminar el Nivel Seleccionado!',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, Eliminar!',
                cancelButtonText: 'No, Cancelar!',
                reverseButtons: true
            }).then((result) => {
                if (result.isConfirmed) {
                    $.ajax({
                        cache: false,                     
                        type: "POST",                     
                        dataType: "json",                     
                        url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",                     
                        data: { accion: 'EliminarModalidad', id_: Id_Editar_Eliminar },                     
                        success: function(response) {                     
                            if (response.respuesta === true) {                     		
                                toastr["info"]('Registro Eliminado', "Sistema");
                                
                                // Recargar tabla automáticamente
                                $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", { 
                                    accion: 'BuscarModalidad', 
                                    codigo_annlectivo: codigo_annlectivo 
                                }, function(res) {
                                    $('#listaContenidoModalidad').empty().append(res.contenido);
                                }, "json");
                            } else {
                                toastr["error"](response.mensaje, "Sistema");
                            }
                        }                     
                    });
                }
            });
        }
    });

    // VALIDACIÓN Y ENVÍO DEL FORMULARIO PRINCIPAL (GUARDAR NIVEL)
    $('#FormNivelNivel').validate({
        ignore: "",
        rules: {
            lstAnnLectivoNivel: { required: true },
            lstNivelNivel: { required: true },
            lstServicioEducativoNivel: { required: true }
        },
        errorElement: "em",
        errorPlacement: function (error, element) {
            error.addClass("invalid-feedback");
            error.insertAfter(element);
        },
        highlight: function (element) {
            $(element).addClass("is-invalid").removeClass("is-valid");
        },
        unhighlight: function (element) {
            $(element).addClass("is-valid").removeClass("is-invalid");
        },
        invalidHandler: function() {
            Swal.fire({
                icon: 'error',
                title: 'Formulario incompleto',
                text: 'Falta información requerida en el formulario.',
                confirmButtonText: 'Revisar'
            });
        },
        submitHandler: function(){	
            var str = $('#FormNivelNivel').serialize();
            
            $.ajax({
                cache: false,
                type: "POST",
                dataType: "json",
                url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",
                data: str + "&accion=GuardarModalidad&codigo_annlectivo=" + codigo_annlectivo + "&codigo_modalidad=" + codigo_modalidad + "&id=" + Math.random(),
                success: function(response){
                    if(response.respuesta == false){
                        Swal.fire({
                            icon: 'error',
                            title: 'No se pudo guardar',
                            text: response.mensaje,
                            confirmButtonText: 'Aceptar'
                        });
                    } else {
                        Swal.fire({
                            icon: 'success',
                            title: '¡Éxito!',
                            text: response.mensaje,
                            timer: 2000,
                            showConfirmButton: false
                        });
                        
                        // Recargar la tabla automáticamente
                        $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", { 
                            accion: 'BuscarModalidad', 
                            codigo_annlectivo: codigo_annlectivo 
                        }, function(res) {
                            $('#listaContenidoModalidad').empty().append(res.contenido);
                        }, "json");
                    }               
                },
                error: function(xhr, status, error) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error de servidor',
                        text: "Error en la petición AJAX: " + error,
                        confirmButtonText: 'Aceptar'
                    });
                }
            });
        },
    });

    // ACTUALIZAR ORDEN DE NIVELES
    $('#goActualizarOrden').on('click', function() {
        var id_nivel = [];
        var orden = [];
        var fila = 0;

        $('#listadoContenidoModalidad tbody tr').each(function() {
            var id = $(this).find('a').attr('href');
            var valOrden = $(this).find('input[name=orden]').val();
            if(id && valOrden) {
                id_nivel.push(id);
                orden.push(valOrden);
                fila++;
            }
        });

        if(fila === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Sin datos',
                text: 'No hay registros para actualizar orden.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }

        $.ajax({
            cache: false,
            type: "POST",
            dataType: "json",
            url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",
            data: {
                accion: 'ActualizarOrden',
                id_nivel: [id_nivel],
                orden: [orden],
                fila: fila
            },
            success: function(response) {
                if(response.respuesta === true) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Actualizado',
                        text: response.mensaje,
                        timer: 1500,
                        showConfirmButton: false
                    });
                    
                    // Recargar tabla
                    $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", { 
                        accion: 'BuscarModalidad', 
                        codigo_annlectivo: codigo_annlectivo 
                    }, function(res) {
                        $('#listaContenidoModalidad').empty().append(res.contenido);
                    }, "json");
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: response.mensaje,
                        confirmButtonText: 'Aceptar'
                    });
                }
            }
        });
    });

});