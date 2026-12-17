// Una simulación por movimiento: decisiones encadenadas que mueven cuatro indicadores.
// c: confianza del grupo · p: participación comunitaria · r: recursos y alianzas · l: legitimidad y transparencia.
// Cada opción: [texto, efectos, lo que pasa]. Los pasos con min: 'intermedio' o 'avanzado' aparecen desde ese nivel.
export const INDICADORES = [
  ['c', 'Confianza del grupo'],
  ['p', 'Participación comunitaria'],
  ['r', 'Recursos y alianzas'],
  ['l', 'Legitimidad y transparencia'],
];
export const SIM = [
// ---------- El Centro ----------
{ titulo: 'Las primeras ocho semanas', lugar: 'Un municipio de montaña con una fuerte tradición de convites',
  intro: 'Un grupo de vecinas y vecinos quiere crear una Fundación Territorial. Hay entusiasmo y también viejas heridas: hace unos años un fondo rotatorio terminó mal y nadie supo qué pasó con la plata. Ustedes acompañan las primeras ocho semanas.',
  pasos: [
    { sit: 'Primera reunión. Llegan doce personas y todas quieren hablar de proyectos.', ops: [
      ['Proponer una ronda de historias: por qué cada quien está aquí y qué ha dado o recibido en el territorio', { c: 2, p: 1 }, 'La conversación cambia de tono. Aparecen motivaciones que nadie conocía.'],
      ['Hacer una lluvia de ideas de proyectos y votar las tres mejores', { c: -1, p: 1 }, 'Salen ideas, pero dos personas se van molestas porque su propuesta quedó fuera.'],
      ['Explicar durante una hora el modelo de Fundación Territorial', { c: 0, l: 1 }, 'La gente entiende el modelo, pero participa poco.'] ] },
    { sit: 'Alguien menciona el fondo rotatorio que fracasó. Se nota la tensión.', ops: [
      ['Nombrarlo abiertamente y preguntar qué aprendió el territorio de esa experiencia', { c: 2, l: 2 }, 'Hablarlo baja la tensión. Surge la idea de que esta vez todo sea público.'],
      ['Cambiar de tema para no dañar el ambiente', { c: -2 }, 'El tema queda flotando. En los pasillos se comenta que «es lo mismo de siempre».'],
      ['Aclarar que este grupo no tiene nada que ver con eso', { c: -1, l: -1 }, 'Suena a defensa. Algunas personas desconfían más.'] ] },
    { sit: 'Una persona dice que «aquí nadie tiene con qué dar».', ops: [
      ['Hacer un ejercicio de activos: listar lo que la gente da sin que nadie se lo pida', { p: 2, c: 1 }, 'La lista se llena: convites, préstamos de herramientas, mingas, colectas por enfermedad.'],
      ['Responder que se buscarán recursos externos', { r: 1, p: -1 }, 'La idea de dar local se debilita desde el comienzo.'],
      ['Darle la razón y enfocarse en voluntariado', { p: 1 }, 'Se reconoce el tiempo, pero se pierde la conversación sobre recursos.'] ] },
    { sit: 'Cada persona hace su autodiagnóstico. Dos marcan confianza muy baja hacia el grupo.', ops: [
      ['Conversar en privado con ellas, sin exponerlas, para entender qué pasa', { c: 2 }, 'Una de ellas cuenta que la excluyeron de otro proceso. Se siente escuchada.'],
      ['Mostrar los resultados en la reunión para que el grupo lo trabaje', { c: -2, l: -1 }, 'Las respuestas eran privadas. Se rompe la confianza en el instrumento.'],
      ['Ignorarlo porque el promedio es bueno', { c: -1 }, 'El problema sigue ahí y reaparecerá.'] ] },
    { sit: 'Una empresa local ofrece pagar los refrigerios y el transporte de las reuniones.', ops: [
      ['Aceptar, agradecer públicamente y dejar claro que no implica decisiones', { r: 2, l: 1 }, 'La relación empieza bien y con reglas claras.'],
      ['Rechazar para no comprometer la independencia', { r: -1, c: 0 }, 'Se pierde una relación que podía crecer con buenas reglas.'],
      ['Aceptar sin contarle al grupo', { r: 1, l: -2 }, 'Cuando se sabe, varias personas se sienten engañadas.'] ] },
    { sit: 'El grupo está cansado. Algunas personas faltan.', ops: [
      ['Acordar una frecuencia realista y repartir tareas pequeñas', { c: 1, p: 1 }, 'La carga baja y vuelve gente.'],
      ['Mantener las reuniones semanales para no perder el impulso', { c: -1 }, 'El grupo se reduce a los más disponibles.'],
      ['Que una persona asuma todo mientras los demás descansan', { c: -1, l: -1 }, 'El proceso empieza a depender de una sola persona.'] ] },
    { sit: 'Se acerca el cierre del Centro. ¿Cómo se decide si seguir?', ops: [
      ['Una decisión explícita en grupo, con las condiciones para continuar escritas', { c: 2, l: 1 }, 'Deciden seguir y saben por qué.'],
      ['Seguir sin hablarlo: «ya estamos en esto»', { c: -1 }, 'Quedan dudas sin resolver.'],
      ['Que decida la persona que más ha trabajado', { c: -1, l: -1 }, 'La decisión no es de todos.'] ] },
    { min: 'intermedio', sit: 'Un exconcejal muy conocido quiere unirse y ofrece «abrir puertas».', ops: [
      ['Invitarlo a participar con las mismas reglas que todos, incluido el acuerdo de independencia política', { l: 1, r: 1 }, 'Acepta. Las reglas quedan escritas antes de que llegue.'],
      ['Darle un rol de vocero por sus contactos', { r: 2, l: -2 }, 'La gente empieza a asociar la Fundación con su grupo político.'],
      ['Rechazarlo sin explicación', { c: 0, r: -1 }, 'Se gana un crítico.'] ] },
    { min: 'avanzado', sit: 'El grupo descubre que dos integrantes tienen una deuda familiar sin resolver entre sí.', ops: [
      ['Acordar con ambos cómo evitar que el conflicto afecte las decisiones, con acompañamiento del equipo', { c: 2 }, 'Se establece un acuerdo y el grupo lo respeta.'],
      ['Pedir a uno de los dos que salga', { c: -1, p: -1 }, 'Se pierde a alguien valioso y queda la sensación de injusticia.'],
      ['No intervenir: es un asunto privado', { c: -1 }, 'El conflicto se cuela en las discusiones.'] ] },
  ] },
// ---------- Encuentro ----------
{ titulo: 'Un grupo para todo el territorio', lugar: 'Municipio con cabecera urbana y veinte veredas',
  intro: 'El grupo decidió seguir. Ahora debe conformarse como grupo promotor, aprender de otras Fundaciones y decidir si firma la adhesión transitoria.',
  pasos: [
    { sit: 'El grupo tiene nueve personas, todas de la cabecera.', ops: [
      ['Invitar a dos personas de las veredas y a una persona joven, ajustando el tamaño', { p: 2, l: 1 }, 'El grupo gana miradas que no tenía.'],
      ['Seguir igual: la cabecera es donde están los recursos', { r: 1, p: -2 }, 'Las veredas no se sienten parte.'],
      ['Abrir el grupo a quien quiera entrar', { p: 1, c: -1 }, 'Llegan muchas personas y las reuniones se vuelven difíciles.'] ] },
    { sit: 'Un integrante preside una asociación que podría postularse a futuras convocatorias.', ops: [
      ['Escribir una política de conflicto de interés y que él la firme primero', { l: 2, c: 1 }, 'Él mismo propone ser ejemplo.'],
      ['Pedirle que no postule nunca su asociación', { c: -1, p: -1 }, 'La asociación pierde oportunidades y él se resiente.'],
      ['No hacer nada: es de confianza', { l: -2 }, 'Cuando gane una convocatoria, habrá sospechas.'] ] },
    { sit: 'Tres Fundaciones cuentan su experiencia en siete minutos cada una.', ops: [
      ['Asignar a cada integrante una Fundación y pedir que anote aprendizajes, no solo logros', { c: 1, r: 1 }, 'El grupo sale con una lista de errores que no quiere repetir.'],
      ['Escuchar sin tomar notas', { c: 0 }, 'Inspira, pero se olvida pronto.'],
      ['Copiar el modelo de la Fundación más grande', { r: 1, l: -1 }, 'El modelo no se ajusta al territorio.'] ] },
    { sit: 'Dos integrantes quieren ser la cara del grupo ante una empresa.', ops: [
      ['Acordar un vocero por gestión, un mensaje común y reporte al grupo', { c: 1, r: 1 }, 'La empresa recibe un mensaje coherente.'],
      ['Que vayan ambos', { c: -1, r: -1 }, 'Se contradicen en la reunión.'],
      ['Que no vaya nadie hasta tener la Fundación', { r: -1 }, 'Se pierde el momento.'] ] },
    { sit: 'El grupo imagina la Fundación y aparecen diez líneas de trabajo.', ops: [
      ['Priorizar dos líneas para los primeros dos años y dejar las demás en un horizonte posterior', { c: 1, l: 1 }, 'El documento se vuelve creíble.'],
      ['Mantener las diez para que nadie se sienta excluido', { c: 0, l: -1 }, 'Nadie entiende qué hará la Fundación.'],
      ['Elegir la línea que más financiadores tiene', { r: 1, p: -1 }, 'La comunidad no se reconoce en la Fundación.'] ] },
    { sit: 'Una vecina pregunta en la tienda qué está haciendo el grupo.', ops: [
      ['Contarle y dejar abierta la invitación a la próxima reunión abierta', { p: 2, l: 1 }, 'Corre la voz de que el proceso es abierto.'],
      ['Decirle que aún es confidencial', { p: -1, l: -1 }, 'Se alimenta el rumor.'],
      ['Decirle que pronto habrá recursos para repartir', { p: 1, l: -2 }, 'Se crean expectativas que no se pueden cumplir.'] ] },
    { sit: 'Llega el momento de la adhesión transitoria.', ops: [
      ['Leer juntos los principios, discutir dudas y firmar', { c: 2, l: 1 }, 'La firma es un acto consciente.'],
      ['Firmar rápido para avanzar', { c: -1 }, 'Algunas personas no saben qué firmaron.'],
      ['Posponerla indefinidamente', { c: -1, r: -1 }, 'El grupo pierde impulso.'] ] },
    { min: 'intermedio', sit: 'Una empresa con un conflicto ambiental abierto ofrece apoyar al grupo.', ops: [
      ['Escuchar a la comunidad afectada antes de responder y fijar condiciones', { l: 2, c: 1 }, 'La decisión se toma con información.'],
      ['Aceptar de inmediato', { r: 2, l: -2 }, 'Una parte de la comunidad se aleja.'],
      ['Rechazar sin conversar', { r: -1 }, 'Se cierra una puerta que quizá podía abrirse con condiciones.'] ] },
    { min: 'avanzado', sit: 'En el grupo hay dos visiones: ambiental y de emprendimiento. Cada bando cuenta votos.', ops: [
      ['Buscar el punto de encuentro: emprendimientos que cuidan el agua y el bosque', { c: 2, l: 1 }, 'Surge un propósito más rico.'],
      ['Votar y que la minoría acepte', { c: -2 }, 'La minoría deja de asistir.'],
      ['Dejar que decida el financiador', { r: 1, l: -2 }, 'El propósito ya no es del grupo.'] ] },
  ] },
// ---------- Territorio ----------
{ titulo: 'La primera práctica de dar', lugar: 'Microcuenca compartida por dos municipios',
  intro: 'El grupo mapea su territorio y organiza su primera práctica: reunir recursos, aunque sean modestos, y asignarlos con un comité de la comunidad.',
  pasos: [
    { sit: '¿Por dónde empieza el mapeo?', ops: [
      ['Por los activos: lo que ya existe y funciona', { p: 2, c: 1 }, 'La comunidad se ve con capacidades.'],
      ['Por los problemas', { p: -1 }, 'El mapa se llena de carencias y desánimo.'],
      ['Copiando el diagnóstico de la alcaldía', { l: -1 }, 'Faltan los saberes de la gente.'] ] },
    { sit: 'El grupo propone un núcleo de cuarenta veredas.', ops: [
      ['Empezar con un núcleo manejable y dejar el resto como zona de influencia', { c: 1, l: 1 }, 'El plan es realista.'],
      ['Mantener las cuarenta', { c: -1, p: -1 }, 'El grupo no alcanza a llegar a ninguna con fuerza.'],
      ['Escoger las veredas de los integrantes', { l: -2 }, 'Parece un reparto entre amigos.'] ] },
    { sit: 'La quebrada que abastece al núcleo se seca cada verano. Las veredas aguas arriba son de otro municipio.', ops: [
      ['Registrar el umbral e incluir esas veredas en la zona de influencia', { l: 1, r: 1 }, 'El problema se entiende como sistema.'],
      ['Ignorarlas: son de otro municipio', { l: -1 }, 'El diagnóstico queda cojo.'],
      ['Convertir el agua en la única prioridad', { p: -1, c: 0 }, 'Otras iniciativas se sienten desplazadas.'] ] },
    { sit: 'Hay que definir quién asigna los recursos de la primera práctica.', ops: [
      ['Un comité de cinco personas de la comunidad, distinto al grupo promotor', { l: 2, p: 2 }, 'La comunidad decide y el grupo se protege.'],
      ['El grupo promotor, que conoce el proceso', { l: -2, c: 0 }, 'Corre el rumor de que se reparten entre ellos.'],
      ['El mayor aportante', { r: 1, l: -2 }, 'La decisión ya no es comunitaria.'] ] },
    { sit: 'El comité y el grupo construyen los criterios.', ops: [
      ['Usar la Rueda de los Criterios y publicarlos antes de la convocatoria', { l: 2, p: 1 }, 'Las reglas se conocen de antemano.'],
      ['Definirlos al leer las propuestas', { l: -2 }, 'Cualquier decisión parece acomodada.'],
      ['Adoptar los criterios de un donante internacional', { r: 1, p: -1 }, 'La comunidad no se reconoce en ellos.'] ] },
    { sit: 'La convocatoria coincide con la cosecha.', ops: [
      ['Mover las fechas para respetar el ritmo del territorio', { p: 2 }, 'Llegan más propuestas de las veredas.'],
      ['Mantener las fechas', { p: -1 }, 'Solo participan quienes tienen tiempo.'],
      ['Hacerla solo en línea', { p: -2 }, 'Las veredas sin señal quedan fuera.'] ] },
    { sit: 'Una propuesta muy bien escrita compite con una modesta de mucho respaldo comunitario.', ops: [
      ['Aplicar los criterios tal como fueron publicados', { l: 2, p: 1 }, 'La decisión se puede explicar.'],
      ['Elegir la mejor escrita', { l: -1, p: -1 }, 'Se premia a quien sabe escribir proyectos.'],
      ['Dividir el dinero entre las dos', { c: 0, l: -1 }, 'Ninguna recibe lo suficiente.'] ] },
    { sit: 'Después de la asignación, ¿qué se publica?', ops: [
      ['Quién decidió, qué se decidió y por qué', { l: 2, c: 1 }, 'La práctica gana credibilidad.'],
      ['Solo las fotos de la entrega', { l: -1 }, 'Faltan las razones.'],
      ['Nada, para no generar conflicto', { l: -2, c: -1 }, 'Crece la desconfianza.'] ] },
    { min: 'intermedio', sit: 'Una iniciativa no seleccionada reclama públicamente.', ops: [
      ['Explicar cómo se aplicaron los criterios y ofrecer retroalimentación', { l: 2, p: 1 }, 'La iniciativa se presenta de nuevo el año siguiente.'],
      ['Cambiar la decisión', { l: -2 }, 'Los criterios pierden valor.'],
      ['No responder', { c: -1, l: -1 }, 'El reclamo se vuelve rumor.'] ] },
    { min: 'avanzado', sit: 'Un actor armado presente en la zona pregunta por los recursos.', ops: [
      ['Activar el protocolo de seguridad con TerritoriA y no exponer información de personas', { c: 1, l: 1 }, 'Se protege a la comunidad.'],
      ['Publicar el mapa completo con nombres para denunciar', { c: -2, p: -2 }, 'Se pone en riesgo a personas.'],
      ['Ignorarlo', { c: -1 }, 'El riesgo sigue sin atenderse.'] ] },
  ] },
// ---------- Tejido ----------
{ titulo: 'Reglas, recursos y relato', lugar: 'Una Fundación en construcción con su primer aliado grande a la vista',
  intro: 'La primera práctica salió bien. Ahora el grupo diseña su gobernanza, su estrategia de recursos y cómo cuenta su historia.',
  pasos: [
    { sit: '¿Cómo se organiza la gobernanza?', ops: [
      ['Junta, dirección y comité de asignación con funciones separadas y periodos definidos', { l: 2, c: 1 }, 'Cada quien sabe qué decide.'],
      ['Que el grupo promotor lo decida todo', { l: -2 }, 'Se concentra el poder.'],
      ['Dejarlo para cuando haya más recursos', { c: -1 }, 'Las decisiones empiezan a ser improvisadas.'] ] },
    { sit: 'Un aportante ofrece el 80 % del presupuesto del primer año.', ops: [
      ['Aceptar una parte, negociar recursos flexibles y diversificar fuentes', { r: 2, l: 1 }, 'La Fundación crece sin depender de uno solo.'],
      ['Aceptar todo', { r: 3, l: -1, c: -1 }, 'Un año después, el aportante cambia de prioridades y la Fundación queda en crisis.'],
      ['Rechazarlo', { r: -2 }, 'Se pierde una oportunidad que podía manejarse.'] ] },
    { sit: 'El aportante quiere aprobar cada asignación hecha con su dinero.', ops: [
      ['Darle voz en la definición de líneas, pero mantener la decisión en el comité', { l: 2, r: 1 }, 'La gobernanza se respeta.'],
      ['Aceptar para no perderlo', { r: 1, l: -2 }, 'El comité pierde sentido.'],
      ['Terminar la relación', { r: -2 }, 'Se pierde un aliado que quizá podía entender.'] ] },
    { sit: 'El grupo prepara su pitch para una reunión con empresas.', ops: [
      ['Pitch en cinco partes con un logro concreto y un pedido claro, practicado con alguien externo', { r: 2, l: 1 }, 'Dos empresas piden una segunda reunión.'],
      ['Presentar todos los problemas del municipio', { r: -1 }, 'La audiencia se abruma.'],
      ['Improvisar', { r: 0, c: -1 }, 'Cada integrante cuenta una historia distinta.'] ] },
    { sit: 'La dirección quiere también presidir la junta.', ops: [
      ['Mantener separados los cargos', { l: 2 }, 'La junta puede supervisar.'],
      ['Aceptar porque es eficiente', { l: -2 }, 'Nadie controla a la dirección.'],
      ['Dejarlo a votación sin explicar el riesgo', { l: -1, c: 0 }, 'Se decide sin información.'] ] },
    { sit: 'Llega el informe de la primera práctica.', ops: [
      ['Publicarlo con cifras, decisiones, resultados y aprendizajes, y presentarlo en asamblea abierta', { l: 2, p: 2 }, 'La comunidad pregunta, opina y se apropia.'],
      ['Enviarlo solo a los aportantes', { l: -1, r: 1 }, 'La comunidad queda por fuera.'],
      ['Publicar solo los éxitos', { l: -1 }, 'El relato pierde credibilidad.'] ] },
    { sit: 'Un medio regional pide opinión sobre un conflicto político local.', ops: [
      ['Responder desde el propósito y los datos, sin tomar partido', { l: 1 }, 'La Fundación se muestra independiente.'],
      ['Apoyar a una de las partes', { l: -2, c: -1 }, 'Pierde a la mitad del territorio.'],
      ['Dejar que cada integrante opine a nombre de la Fundación', { l: -1 }, 'Mensajes contradictorios.'] ] },
    { min: 'intermedio', sit: 'Una alianza pública ofrece muchos recursos con plazos muy cortos.', ops: [
      ['Evaluar la capacidad real y negociar plazos o tomar solo una parte', { r: 1, l: 1 }, 'Se cumple bien lo acordado.'],
      ['Aceptar todo', { r: 2, c: -2 }, 'El equipo se agota y la calidad baja.'],
      ['Rechazar sin evaluar', { r: -1 }, 'Se pierde una relación con lo público.'] ] },
    { min: 'avanzado', sit: 'La Fundación recibe un legado en tierras.', ops: [
      ['Analizar costos, obligaciones y coherencia con el objeto antes de aceptar', { r: 1, l: 1 }, 'La decisión es informada.'],
      ['Aceptar de inmediato', { r: 1, c: -1 }, 'Aparecen impuestos y conflictos de linderos.'],
      ['Venderlas sin consultar', { r: 1, l: -2 }, 'La familia del donante se siente traicionada.'] ] },
  ] },
// ---------- Regeneración ----------
{ titulo: 'Del papel al funcionamiento', lugar: 'Una Fundación a punto de constituirse',
  intro: 'El grupo formaliza la Fundación, prepara su primer año y se integra de lleno al Movimiento.',
  pasos: [
    { sit: '¿Por dónde empieza la formalización?', ops: [
      ['Figura jurídica, estatutos y acta, Cámara de Comercio, NIT y RUT, cuenta y luego el RTE', { l: 2 }, 'Cada paso tiene sus documentos listos.'],
      ['Solicitar primero el RTE', { l: -1, c: -1 }, 'La solicitud no procede sin los pasos anteriores.'],
      ['Abrir una cuenta personal mientras tanto', { l: -2 }, 'Se mezclan recursos personales y de la Fundación.'] ] },
    { sit: 'Los estatutos se están redactando.', ops: [
      ['Incluir la gobernanza practicada, la política de conflicto de interés y la prohibición de distribuir excedentes', { l: 2, c: 1 }, 'Los estatutos reflejan lo que el grupo ya vive.'],
      ['Copiar los estatutos de otra fundación', { l: -1 }, 'No coinciden con cómo decide el grupo.'],
      ['Objeto social amplísimo «para hacer de todo»', { l: -1, r: 1 }, 'La Fundación pierde foco.'] ] },
    { sit: 'Un aliado quiere aportar antes de que haya cuenta bancaria.', ops: [
      ['Canalizarlo a través de TerritoriA como administrador de recursos', { r: 2, l: 1 }, 'El aporte llega con respaldo contable.'],
      ['Recibirlo en la cuenta de un integrante', { r: 1, l: -2 }, 'Se pone en riesgo la confianza y la contabilidad.'],
      ['Pedirle que espere un año', { r: -2 }, 'El aliado se enfría.'] ] },
    { sit: 'Hay que planear el primer año.', ops: [
      ['Teoría de cambio con capital natural, tres metas medibles, fuentes de recursos y fechas de revisión', { l: 2, r: 1 }, 'La junta aprueba un plan que se puede seguir.'],
      ['Una lista de veinte actividades', { c: -1 }, 'Nadie sabe cuáles son prioritarias.'],
      ['Esperar a tener recursos para planear', { r: -1 }, 'Los aliados piden un plan que no existe.'] ] },
    { sit: 'Una sola persona firma todos los pagos.', ops: [
      ['Firma conjunta sobre cierto monto y conciliación revisada por otra persona', { l: 2, c: 1 }, 'Se reduce el riesgo.'],
      ['Dejarlo así porque es de confianza', { l: -1 }, 'Si se enferma, todo se detiene.'],
      ['Que esa persona lleve también la contabilidad', { l: -2 }, 'Se pierde el control cruzado.'] ] },
    { sit: 'La comunidad quiere saber si el agua mejora.', ops: [
      ['Indicadores que la comunidad pueda observar, como el caudal en verano, medidos en fechas acordadas', { p: 2, l: 1 }, 'La gente se apropia de la medición.'],
      ['Contratar un laboratorio externo una vez', { r: -1 }, 'Un dato aislado no muestra tendencia.'],
      ['Contar los árboles prometidos', { l: -1 }, 'Promesas no son resultados.'] ] },
    { sit: 'La Fundación está constituida. ¿Qué sigue con el Movimiento?', ops: [
      ['Adhesión plena: intercambios, herramientas compartidas y preparación para el Fondo Biorregional', { r: 2, c: 1 }, 'La Fundación entra a una comunidad de práctica.'],
      ['Caminar sola para ganar autonomía', { r: -1, c: 0 }, 'Repite errores que otras ya resolvieron.'],
      ['Pedir recursos al Fondo de inmediato', { r: 0, l: -1 }, 'Aún no tiene la práctica que el Fondo valora.'] ] },
    { min: 'intermedio', sit: 'Llega un aporte grande en diciembre que no alcanza a ejecutarse.', ops: [
      ['Revisar con el contador cómo registrarlo y destinarlo según las reglas del RTE', { l: 2, r: 1 }, 'Se cumple la norma y el aporte se usa bien.'],
      ['Gastarlo a la carrera antes del 31', { r: 0, l: -2 }, 'Se gasta mal.'],
      ['No registrarlo hasta enero', { l: -2 }, 'Se crea un problema contable.'] ] },
    { min: 'avanzado', sit: 'Un año después, la junta no se ha reunido en seis meses.', ops: [
      ['Convocarla, revisar el plan y acordar un calendario de reuniones', { l: 2, c: 1 }, 'La Fundación recupera su gobernanza.'],
      ['Dejar que la dirección siga sola', { l: -2 }, 'Se incumplen los estatutos.'],
      ['Cambiar a toda la junta sin conversar', { c: -2 }, 'Se pierde memoria y relaciones.'] ] },
  ] },
];
