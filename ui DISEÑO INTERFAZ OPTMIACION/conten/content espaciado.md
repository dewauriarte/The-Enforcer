Déjame hacerte una pregunta: ¿cuánto espacio debo poner entre este encabezado y este párrafo? Podrías decir que debería ser igual a la altura del encabezado (una unidad), o tal vez 1.15 o 1.25 veces su tamaño. Pero si se aleja mucho más, deja de parecer que están conectados. Se vuelve absurdo, ¿verdad? Sabemos que el encabezado y el párrafo deben permanecer dentro de una especie de "zona de confort".

Eso es bastante directo. Pero, ¿qué pasa cuando metemos un **subtítulo** en la mezcla?

Ahora es un poco más complicado. ¿Debería estar más cerca del encabezado, más cerca del párrafo o exactamente en el medio? ¿Y qué pasa si ponemos esto en una tarjeta (*card*) y añadimos una imagen o una barra de acción? De repente, ya no es tan sencillo. Y ni siquiera hemos hablado de otros factores como el radio del borde (*border radius*).

Una tarjeta bien espaciada debería verse así. Cuando la comparamos con la que empezamos, puedes ver que la de la derecha se siente mucho más equilibrada. Pero, ¿realmente lo es? Hagamos zoom y averigüémoslo.

### **Correcciones Ópticas vs. Matemáticas**

¿Cuál de estas tiene un **relleno (padding) simétrico**? Muchos pensarían que es la de la derecha, pero en realidad es la de la izquierda. La de la derecha se siente mejor debido a algo llamado **correcciones ópticas**.

Para ilustrar mejor a qué me refiero, hagamos zoom en la otra. Matemáticamente, el padding de esta tarjeta es simétrico: el padding izquierdo y el superior son iguales, tienen el mismo número de píxeles. Pero no *se siente* simétrico. Queremos sentir que el texto encajaría perfectamente en esa esquina superior izquierda, pero cuando el padding es matemáticamente simétrico, terminas con un poco de exceso en la parte superior. Hay espacio extra.

Resulta que este espacio extra se deriva de la diferencia entre la altura de la caja delimitadora (*bounding box*) y la altura real de los píxeles renderizados de las formas del texto. Cuando compensamos esa cantidad exacta, terminamos con algo que se ve simétrico.

Esto responde a una incógnita y nos da una idea de lo complicado que puede ser el espaciado cuando entras en los detalles. Pero, ¿qué pasa con todo lo demás? ¿A qué distancia debe estar cada cosa de las demás?

### **Las 3 Leyes del Espaciado**

Para encontrar el espaciado perfecto, existen tres leyes.

**1\. Todo elemento está relacionado con los demás.** Incluso si es solo porque están en el mismo *viewport* (ventana gráfica).

**2\. Algunas relaciones son más fuertes que otras.** De aquí proviene tu jerarquía de información. Cuanto más fuerte sea la relación, más cerca deben estar los elementos entre sí, hablando en términos generales.

Hablemos de la **fuerza de la relación** mirando este mockup de la app de Mail de escritorio de Apple (diseño de Austin Conniff en la comunidad de Figma):

* **Relación Fuerte:** El encabezado y la línea de asunto dentro de cada elemento de la lista. Son parte de la misma unidad de información (el correo electrónico).  
* **Relación Débil:** Este encabezado específico y este elemento del menú de la barra lateral. El encabezado está atado al correo, pero el elemento de la barra lateral está atado a la navegación general de la app.

A veces el contenido cambia las reglas. Miremos un widget del clima con texto de relleno ("Lorem Ipsum").

* Tenemos un encabezado y un icono del clima. Están separados y son visualmente diferentes (relación débil).  
* Pero si reemplazamos esto con contenido real, añadimos una nueva capa de complejidad. De repente, las relaciones cambian. El encabezado y el icono nos hablan del clima, por lo que tienen algo en común. Pero el subtítulo nos dice en qué ciudad estamos.  
* Para arreglar esta tarjeta, moveremos el icono a la izquierda y lo haremos un poco más grande. Ahora, uno al lado del otro, puedes ver cómo el de la derecha refleja con mayor precisión las relaciones entre los elementos.

### **¿Cuánto espacio usar? (No lo hagas "a ojo")**

No adivines. En su lugar, usaremos **valores de espaciado preestablecidos de un sistema de escala**. Para esta demostración, usaremos el sistema **Lift Kit**.

Estamos diseñando un manual para empleados y necesitamos dividir el espaciado para que sea más fácil de leer.

1. **Escaneo de relaciones:** Agrupamos elementos en pares. Título y subtítulo (fácil). Encabezado y subencabezado (fácil). Pero, ¿y este párrafo?  
2. **El problema del sándwich:** Tenemos tres elementos de texto. Todo se reduce al del medio (el subtítulo). ¿Está más relacionado con el título o con el párrafo? Es un subtítulo, así que su relación es más fuerte con el título.  
3. **Aplicando la escala:**  
   * **Título \+ Subtítulo:** Deben estar cerca. Vamos a nuestra lista de variables y aplicamos **Extra Small (XS)**. *Nota: Recuerda que el margen siempre se deriva del elemento de texto más grande.*  
   * **Subtítulo \+ Párrafo:** La única regla aquí es que deben estar más separados que los dos primeros. Voy a saltarme un nivel y aplicar el valor **Medium (M)**.  
4. **Siguiente sección:** Ahora tenemos el mismo párrafo y luego un nuevo encabezado ("Quick Context"). Semánticamente, esta nueva sección no tiene nada que ver con el párrafo anterior.  
   * Si miramos los espacios A, B y C: A debe ser mayor que B, y B mayor que C.  
   * Ya usamos XS y M, así que elegiré **Large (L)**. La escala de Lift Kit es exponencial, así que no siempre necesitas saltar niveles, pero ayuda cuando tratas con tamaños pequeños.

Recorremos todo el documento así. "Hacemos a ojo", pero con parámetros. El sistema de escala nos da libertad creativa y nos evita tomar malas decisiones. Al final, cuando quitamos las anotaciones, es mucho más fácil de leer.

