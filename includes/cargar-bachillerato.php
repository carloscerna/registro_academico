<?php
// ruta de los archivos con su carpeta
$path_root = trim($_SERVER['DOCUMENT_ROOT']);
// Incluimos el archivo de funciones y conexión a la base de datos
include($path_root . "/registro_academico/includes/mainFunctions_conexion.php");

// armando el Query.
$pdo = $dblink;
try {
    // Verificar si se recibió el año lectivo
    if (!isset($_REQUEST['annlectivo'])) {
        echo json_encode(["error" => "Año lectivo no proporcionado"]);
        exit;
    }

    $annLectivo = $_REQUEST['annlectivo'];
    $codigoPerfil = $_SESSION['codigo_perfil'];
    $codigoPersonal = trim($_SESSION['codigo_personal']);
    
    // Validar si se permite respaldo (solo aplicará si se solicita expresamente, ej: en el Tab Nivel)
    $permitirRespaldo = isset($_REQUEST['permitir_respaldo']) && $_REQUEST['permitir_respaldo'] == '1';

    // Definir la consulta según el perfil del usuario o si se solicita el respaldo
    $query = "";
    
    if ($permitirRespaldo && ($codigoPerfil == '01' || $codigoPerfil == '04' || $codigoPerfil == '05')) {
        // Catálogo completo (Solo para el Tab Nivel cuando se requiera)
        $query = "SELECT codigo, nombre FROM bachillerato_ciclo WHERE codigo_estatus = '01' ORDER BY id_bachillerato_ciclo ASC, ordenar ASC";
    } elseif ($codigoPerfil == '06') {    // Docente
        $query = "SELECT DISTINCT 
                    cd.codigo_bachillerato as codigo, 
                    bach.nombre AS nombre
                    FROM carga_docente cd
                    INNER JOIN bachillerato_ciclo bach ON bach.codigo = cd.codigo_bachillerato
                    WHERE cd.codigo_ann_lectivo = :annLectivo
                    AND cd.codigo_docente = :codigoPersonal
                    ORDER BY cd.codigo_bachillerato";
    } elseif ($codigoPerfil == '04' || $codigoPerfil == '05' || $codigoPerfil == '01') { 
        // 🔒 Filtro estricto: Muestra ÚNICAMENTE lo ya almacenado en organizar_ann_lectivo_ciclos para el año
        $query = "SELECT organnciclo.codigo_ann_lectivo, organnciclo.codigo_bachillerato as codigo, bach.nombre AS nombre
                  FROM organizar_ann_lectivo_ciclos organnciclo
                  INNER JOIN bachillerato_ciclo bach ON bach.codigo = organnciclo.codigo_bachillerato
                  WHERE organnciclo.codigo_ann_lectivo = :annLectivo
                  ORDER BY organnciclo.ordenar";
    } else {
        echo json_encode(["error" => "Perfil no autorizado: " . $codigoPerfil]);
        exit;
    }

    if ($annLectivo == '0') {
        $query = "SELECT codigo, nombre FROM bachillerato_ciclo WHERE codigo_estatus = '01'";
        $stmt = $pdo->prepare($query);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
    } else {
        $stmt = $pdo->prepare($query);
        
        // Vincular parámetro si la consulta requiere el año lectivo
        if (!($permitirRespaldo && ($codigoPerfil == '01' || $codigoPerfil == '04' || $codigoPerfil == '05'))) {
            $stmt->bindParam(':annLectivo', $annLectivo, PDO::PARAM_INT);
            if ($codigoPerfil == '06') {
                $stmt->bindParam(':codigoPersonal', $codigoPersonal, PDO::PARAM_INT);
            }
        }
        
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Envío de datos en formato JSON
        echo json_encode($result);
    }

} catch (Exception $e) {
    echo json_encode(["error" => "Error al obtener los datos: " . $e->getMessage()]);
}
?>