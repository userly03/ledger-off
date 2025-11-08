import logging
from datetime import datetime
from usuarios.models import AuditLog

logger = logging.getLogger(__name__)

def registrar_auditoria(usuario, accion, entidad_tipo, entidad_id, detalles=""):
    """
    Registra una acción de auditoría tanto en la base de datos (AuditLog)
    como en el log del sistema.
    """
    try:
        # Guardar en base de datos
        AuditLog.objects.create(
            usuario=usuario,
            accion=accion,
            entidad_afectada=entidad_tipo,
            entidad_id=entidad_id,
            detalles=detalles,
            ip_address=getattr(usuario, "_remote_addr", None) or "",
            user_agent=getattr(usuario, "_user_agent", None) or "",
        )

        # También escribir en log local
        logger.info(
            f"[AUDITORÍA] {datetime.now().isoformat()} | Usuario={usuario} | "
            f"Acción={accion} | Entidad={entidad_tipo} | ID={entidad_id} | Detalles={detalles}"
        )

    except Exception as e:
        logger.error(f"Error registrando auditoría: {str(e)}")
