// Variables globales
var idUser_ok = 0;
var accion_gst = 'noAccion';
var accion = "";
var Id_Editar_Eliminar = 0;
var Accion_Editar_Eliminar = "noAccion";
var codigo_annlectivo = "";
var codigo_modalidad = "";

// INICIO DE LA FUNCIÓN PRINCIPAL
$(function () {

    // Ocultar alertas iniciales
    $("#AlertSeGST").hide();

    // ---------------------------------------------------------------------
    // 1. CARGA INICIAL DE SELECTS PRINCIPALES (Año Lectivo y Modalidad)
    // ---------------------------------------------------------------------
    var miselectAnn = $("#lstAnnLectivoSeGST");
    var miselectMod = $("#lstModalidadSeGST");
    var miselectSe = $("#lstSeGST");
    var miselectGrado = $("#lstGradoSeGST");
    var miselectSeccion = $("#lstSeccionSeGST");
    var miselectTurno = $("#lstTurnoSeGST");

    // Cargar Año Lectivo al iniciar
    if (miselectAnn.length) {
        cargarOpciones(miselectAnn, "includes/cargar-ann-lectivo.php");
    }

    // Cuando cambia Año Lectivo -> Cargar Modalidades asociadas y limpiar dependientes
    miselectAnn.on('change', function () {
        $("#AlertSeGST").hide();
        let idAnnLectivo = $(this).val();
        
        // Limpiar selects dependientes
        miselectMod.empty().append('<option value="00">Seleccionar...</option>');
        miselectSe.empty().append('<option value="00">Seleccionar...</option>');
        miselectGrado.empty().append('<option value="00">Seleccionar...</option>');
        miselectSeccion.empty().append('<option value="00">Seleccionar...</option>');
        miselectTurno.empty().append('<option value="00">Seleccionar...</option>');
        $('#listaContenidoSeGST').empty();

        if (idAnnLectivo !== "00" && idAnnLectivo !== "") {
            cargarOpcionesDependiente(miselectMod, "includes/cargar-bachillerato.php", { annlectivo: idAnnLectivo});
        }
    });

    // Cuando cambia Modalidad -> Cargar Servicios Educativos, Grados, Secciones y Turnos
// Cuando cambia Modalidad -> Cargar Servicios Educativos, Grados, Secciones y Turnos mediante JSON personalizado
    miselectMod.on('change', function () {
        $("#AlertSeGST").hide();
        let idModalidad = $(this).val();
        
        miselectSe.empty().append('<option value="00">Seleccionar...</option>');
        miselectGrado.empty().append('<option value="00">Seleccionar...</option>');
        miselectSeccion.empty().append('<option value="00">Seleccionar...</option>');
        miselectTurno.empty().append('<option value="00">Seleccionar...</option>');
        $('#listaContenidoSeGST').empty();

        if (idModalidad !== "00" && idModalidad !== "") {
            
            // Función auxiliar interna para poblar los selectores usando 'codigo' y 'descripcion'
            function poblarSelect(selector, url, datosExtra = {}) {
                selector.html('<option value="">Cargando...</option>');
                $.post(url, datosExtra, function (data) {
                    selector.empty().append('<option value="00">Seleccionar...</option>');
                    if (data && data.length > 0) {
                        for (var i = 0; i < data.length; i++) {
                            // Usamos explícitamente item.codigo e item.descripcion
                            selector.append('<option value="' + data[i].codigo + '">' + data[i].descripcion + '</option>');
                        }
                    }
                }, "json").fail(function() {
                    selector.empty().append('<option value="00">Error al cargar</option>');
                });
            }

            // Cargar Servicio Educativo
            poblarSelect(miselectSe, "includes/cargar-servicio-educativo.php", { modalidad: idModalidad });
            // Cargar Grados
            poblarSelect(miselectGrado, "includes/cargar-grado.php", { modalidad: idModalidad });
            // Cargar Secciones
            poblarSelect(miselectSeccion, "includes/cargar-seccion.php", { modalidad: idModalidad });
            // Cargar Turnos
            poblarSelect(miselectTurno, "includes/cargar-turno.php", { modalidad: idModalidad });
        }
    });
    // ---------------------------------------------------------------------
    // 2. NAVEGACIÓN Y LIMPIEZA DE MODAL
    // ---------------------------------------------------------------------
    $("#NavOrganizacionAsignacion ul.nav > li > a").on("click", function () {
        if ($(this).text().trim() === "Grado/Sección/Turno") {
            $('#listaContenidoSeGST').empty();
            $("#AlertSeGST").hide();
            $("#lstAnnLectivoSeGST").val('00');
            $("#lstModalidadSeGST").empty().append('<option value="00">Seleccionar...</option>');
            $("#lstSeGST, #lstGradoSeGST, #lstSeccionSeGST, #lstTurnoSeGST").empty().append('<option value="00">Seleccionar...</option>');
        }
    });

    // Al cerrar la ventana modal -> Resetear formulario y limpiar errores
    $("#VentanaSeGST").on('hidden.bs.modal', function () {
        $("#formVentanaSeGST")[0].reset();
        $("label.error, em.invalid-feedback").remove();
        $(".is-invalid, .is-valid").removeClass("is-invalid is-valid");
        accion = "";
    });

    // ---------------------------------------------------------------------
    // 3. EVENTO CLIC EN TABLA (EDITAR / ELIMINAR)
    // ---------------------------------------------------------------------
    $('body').on('click', '#listaContenidoSeGST a', function (e) {
        e.preventDefault();
        
        Id_Editar_Eliminar = $(this).attr('href');
        var accion_ok = $(this).attr('data-accion');

        // --- ACCIÓN: EDITAR ---
        if (accion_ok === 'EditarSeGST') {
            $('#accion_gst').val('EditarSeGST');
            accion = 'EditarGST';

            var id_ = $(this).closest('tr').children('td:eq(2)').text().trim();

            $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", 
                { id_: id_, accion: accion },
                function (data) {
                    if (data && data.length > 0) {
                        var texto_annlectivo_gst = $("#lstAnnLectivoSeGST option:selected").text();
                        var texto_modalidad_gst = $("#lstModalidadSeGST option:selected").text();

                        if ($('#infoAnnLectivo').length) {
                            $('#infoAnnLectivo').val(texto_annlectivo_gst);
                            $('#infoModalidad').val(texto_modalidad_gst);
                        } else {
                            $("#TextoAnnLectivoSeGST").text("Año lectivo: " + texto_annlectivo_gst);
                            $("#TextoModalidadesSeGST").text("Modalidad: " + texto_modalidad_gst);
                        }

                        listar_CodigoSeGST(data[0].codigo_se);
                        listar_CodigoTurnoGST(data[0].codigo_turno);

                        $("label[for=LblTituloSeGST]").text("Grado/Sección/Turno | Actualizar");
                        accion = "ActualizarSeGST";
                        accion_gst = "ActualizarGST";

                        $('#VentanaSeGST').modal("show");
                    } else {
                        toastr["error"]("No se encontraron los datos del registro.", "Sistema");
                    }
                }, "json"
            );
        }

        // --- ACCIÓN: ELIMINAR ---
        if (accion_ok === 'EliminarSeGST') {
            const swalWithBootstrapButtons = Swal.mixin({
                customClass: { confirmButton: 'btn btn-success me-2', cancelButton: 'btn btn-danger' },
                buttonsStyling: false
            });

            swalWithBootstrapButtons.fire({
                title: '¿Qué desea hacer?',
                text: '¡Eliminar el registro seleccionado!',
                type: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, ¡Eliminar!',
                cancelButtonText: 'No, ¡Cancelar!',
                reverseButtons: true,
                allowOutsideClick: false
            }).then((result) => {
                if (result.value) {
                    $.ajax({
                        cache: false,
                        type: "POST",
                        dataType: "json",
                        url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",
                        data: { accion: 'EliminarSeGST', id_: Id_Editar_Eliminar },
                        success: function (response) {
                            if (response.respuesta === true) {
                                toastr["success"]("Registro eliminado correctamente", "Sistema");
                                ejecutarBusquedaTabla();
                            } else {
                                toastr["error"]("No se pudo eliminar el registro", "Sistema");
                            }
                        }
                    });
                }
            });
        }
    });

    // ---------------------------------------------------------------------
    // 4. BÚSQUEDA Y GUARDADO (NUEVO REGISTRO)
    // ---------------------------------------------------------------------
    $('#goBuscarSeGST').on('click', function () {
        codigo_annlectivo = $("#lstAnnLectivoSeGST").val();
        codigo_modalidad = $("#lstModalidadSeGST").val();

        if (codigo_annlectivo === "00" || !codigo_annlectivo) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe Seleccionar Año Lectivo para Buscar.");
            return;
        }
        if (codigo_modalidad === "00" || !codigo_modalidad) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe Seleccionar la Modalidad para Buscar.");
            return;
        }

        ejecutarBusquedaTabla();
    });

    function ejecutarBusquedaTabla() {
        codigo_annlectivo = $("#lstAnnLectivoSeGST").val();
        codigo_modalidad = $("#lstModalidadSeGST").val();
        accion = 'BuscarSeGST';

        $.post("php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php", 
            { accion: accion, codigo_annlectivo: codigo_annlectivo, codigo_modalidad: codigo_modalidad },
            function (response) {
                if (response.respuesta === true) {
                    toastr["info"]('Registros Encontrados', "Sistema");
                } else {
                    toastr["warning"]('Registros No Encontrados', "Sistema");
                }
                $('#listaContenidoSeGST').empty().html(response.contenido);
            }, "json"
        );
    }

    // Botón Guardar Nuevo Registro (#goGuardarSeGST)
    $('#goGuardarSeGST').on('click', function () {
        codigo_annlectivo = $("#lstAnnLectivoSeGST").val();
        codigo_modalidad = $("#lstModalidadSeGST").val();
        var servicio = $("#lstSeGST").val();
        var grado = $("#lstGradoSeGST").val();
        var seccion = $("#lstSeccionSeGST").val();
        var turno = $("#lstTurnoSeGST").val();

        if (codigo_annlectivo === "00" || !codigo_annlectivo) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar un Año Lectivo.");
            return;
        }
        if (codigo_modalidad === "00" || !codigo_modalidad) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar una Modalidad.");
            return;
        }
        if (servicio === "00" || !servicio) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar un Servicio Educativo.");
            return;
        }
        if (grado === "00" || !grado) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar un Grado.");
            return;
        }
        if (seccion === "00" || !seccion) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar una Sección.");
            return;
        }
        if (turno === "00" || !turno) {
            $("#AlertSeGST").show().find("#TextoAlertSeGST").text("Debe seleccionar un Turno.");
            return;
        }

        $("#AlertSeGST").hide();
        accion = 'GuardarSeGST';

        var str = $('#FormSeGST').serialize();

        $.ajax({
            cache: false,
            type: "POST",
            dataType: "json",
            url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",
            data: str + "&accion=" + accion + "&id=" + Math.random(),
            success: function (response) {
                if (response.respuesta === false) {
                    toastr["error"](response.mensaje || "El registro ya existe o no se pudo guardar.", "Sistema");
                } else {
                    toastr["success"]("Registro guardado con éxito", "Sistema");
                    ejecutarBusquedaTabla(); // Refrescar la tabla automáticamente
                }
            },
            error: function () {
                toastr["error"]("Ocurrió un error al procesar la solicitud en el servidor.", "Sistema");
            }
        });
    });

    // Botón Actualizar dentro del Modal
    $('#goActualizarSeGST').on('click', function () {
        codigo_annlectivo = $("#lstAnnLectivoSeGST").val();
        codigo_modalidad = $("#lstModalidadSeGST").val();
        var codigo_servicio_educativo = $("#formVentanaSeGST select[name=lstSeGST]").val();

        if (codigo_servicio_educativo === "00" || codigo_servicio_educativo === "" || codigo_servicio_educativo === null) {
            toastr["warning"]("Debe seleccionar un Servicio Educativo para Guardar.", "Sistema");
            return;
        }

        accion = 'ActualizarSeGST';
        $('#accion_gst').val('ActualizarSeGST');
        $('#formVentanaSeGST').submit();
    });

    // ---------------------------------------------------------------------
    // 5. VALIDACIÓN Y ENVÍO DEL FORMULARIO DEL MODAL (JQUERY VALIDATE)
    // ---------------------------------------------------------------------
    $('#formVentanaSeGST').validate({
        ignore: "",
        rules: {
            lstSeGST: { required: true },
            lstTurnoSeGST: { required: true }
        },
        errorElement: "em",
        errorPlacement: function (error, element) {
            error.addClass("invalid-feedback");
            error.insertAfter(element.closest('.input-group').length ? element.closest('.input-group') : element);
        },
        highlight: function (element) {
            $(element).addClass("is-invalid").removeClass("is-valid");
        },
        unhighlight: function (element) {
            $(element).addClass("is-valid").removeClass("is-invalid");
        },
        submitHandler: function () {
            var str = $('#formVentanaSeGST').serialize();

            $.ajax({
                cache: false,
                type: "POST",
                dataType: "json",
                url: "php_libs/soporte/Mantenimiento/Organizacion Asignacion/phpAjaxOrganizacionAsignacion.php",
                data: str + "&accion=" + accion + "&id=" + Math.random() + "&id_=" + Id_Editar_Eliminar + "&codigo_annlectivo=" + codigo_annlectivo + "&codigo_modalidad=" + codigo_modalidad,
                success: function (response) {
                    if (response.respuesta === false) {
                        toastr["error"](response.mensaje, "Sistema");
                    } else {
                        toastr["success"](response.mensaje || "Registro actualizado con éxito", "Sistema");
                        $('#VentanaSeGST').modal("hide");
                        ejecutarBusquedaTabla();
                    }
                },
                error: function () {
                    toastr["error"]("Ocurrió un error al procesar la solicitud en el servidor.", "Sistema");
                }
            });
        }
    });

}); // FIN DEL READY

// ---------------------------------------------------------------------
// FUNCIONES EXTERNAS DE CARGA DE SELECTS (Servicio Educativo y Turno)
// ---------------------------------------------------------------------
function listar_CodigoSeGST(CodigoSeGST) {
    var miselect = $("#formVentanaSeGST select[name=lstSeGST]");
    miselect.empty().append('<option value="">Cargando...</option>');

    $.post("includes/cargar-servicio-educativo.php", function (data) {
        miselect.empty().append('<option value="00">Seleccionar...</option>');
        $.each(data, function (i, item) {
            var isSelected = (CodigoSeGST == item.codigo) ? 'selected' : '';
            miselect.append('<option value="' + item.codigo + '" ' + isSelected + '>' + item.descripcion + '</option>');
        });
    }, "json");
}

function listar_CodigoTurnoGST(CodigoTurnoGST) {
    var miselect = $("#formVentanaSeGST select[name=lstTurnoSeGST]");
    miselect.empty().append('<option value="">Cargando...</option>');

    $.post("includes/cargar-turno.php", function (data) {
        miselect.empty().append('<option value="00">Seleccionar...</option>');
        $.each(data, function (i, item) {
            var isSelected = (CodigoTurnoGST == item.codigo) ? 'selected' : '';
            miselect.append('<option value="' + item.codigo + '" ' + isSelected + '>' + item.descripcion + '</option>');
        });
    }, "json");
}