# Sistema de Editor Markdown Mejorado - The Enforcer

## 🎯 Resumen de Mejoras Implementadas

Se ha implementado un sistema completo de edición markdown con **modo híbrido** que permite alternar entre edición markdown tradicional y un editor visual tipo Word/Notion.

---

## ✨ Funcionalidades Principales

### 1. **Modo Híbrido de Edición**
- **Modo Markdown**: Editor split-screen con sintaxis markdown (izquierda) y preview en vivo (derecha)
- **Modo Visual (WYSIWYG)**: Editor tipo Word donde ves directamente el formato mientras escribes
- Toggle fácil entre modos en la parte superior del editor

### 2. **Sistema de Subida de Imágenes** 🖼️
- **Dialog con 2 tabs:**
  - **Upload File**: Arrastra o selecciona archivos desde tu computadora
  - **External URL**: Pega URL de imagen externa
- Sube automáticamente a Firebase Storage (`media/content/images/`)
- Preview de imagen antes y después de subir
- Formatos soportados: JPG, PNG, GIF, WebP, SVG
- Límite: 10MB
- Inserta markdown automáticamente: `![descripción](url)`

### 3. **Constructor Visual de Tablas** 📊
- Dialog interactivo para crear tablas
- Controles para ajustar filas/columnas (1-20 filas, 1-10 columnas)
- Edita contenido de cada celda en tiempo real
- Preview del markdown generado
- **Auto-formateo**: Agrega líneas vacías antes/después para evitar conflictos

### 4. **Lightbox para Imágenes** 🔍
- Click en cualquier imagen para zoom
- Vista completa en modal oscuro
- Muestra alt text como caption
- Cerrar con botón X o click fuera

### 5. **Auto-Save** 💾
- Guarda automáticamente cada 2 segundos
- Hook reutilizable: `useAutoSave(content, { delay: 2000, onSave })`
- Guarda al desmontar componente

### 6. **Unsaved Changes Warning** ⚠️
- Alerta al usuario si intenta salir con cambios no guardados
- Hook reutilizable: `useUnsavedChangesWarning(hasChanges, enabled)`

---

## 📦 Nuevos Componentes Creados

### Componentes UI
```
app/src/components/ui/
├── markdown-editor.tsx          ← Editor principal con toggle de modo
├── markdown-renderer.tsx        ← Renderiza markdown con lightbox
├── markdown-toolbar.tsx         ← Toolbar con botones de formato + dialogs
├── rich-text-editor.tsx         ← Editor WYSIWYG con Tiptap
├── image-upload-dialog.tsx      ← Dialog subida/URL de imágenes
├── table-builder-dialog.tsx     ← Dialog constructor de tablas
└── image-lightbox.tsx           ← Lightbox para zoom de imágenes
```

### Hooks
```
app/src/hooks/
├── use-auto-save.ts                    ← Hook auto-guardar con debounce
└── use-unsaved-changes-warning.ts      ← Hook alerta cambios sin guardar
```

### Storage (Ya existía, se reutilizó)
```
app/src/lib/firebase/storage.ts  ← Funciones de Firebase Storage
```

---

## 🚀 Cómo Usar

### Subir Imágenes

**Opción 1: Desde archivo local**
1. Click en botón "Image" (ícono 🖼️) en toolbar
2. Tab "Upload File"
3. Arrastra imagen o click para seleccionar
4. Espera progreso de subida
5. Escribe descripción (alt text)
6. Click "Insert Image"
7. ✅ Markdown insertado automáticamente

**Opción 2: Desde URL**
1. Click en botón "Image"
2. Tab "External URL"
3. Pega URL de imagen
4. Click "Preview" para verificar
5. Escribe descripción
6. Click "Insert Image"

### Crear Tablas

1. Click en botón "Table" (ícono 📊) en toolbar
2. Ajusta filas y columnas con +/-
3. Llena contenido de headers y celdas
4. Ve preview del markdown abajo
5. Click "Insert Table"
6. ✅ Tabla insertada con formato perfecto (con espacios antes/después)

### Cambiar Modo de Edición

**Markdown → Visual:**
1. Click botón "Visual" arriba a la derecha
2. Contenido se convierte a editor rico
3. Usa toolbar para formatear (negrita, cursiva, etc.)
4. Inserta imágenes y tablas igual

**Visual → Markdown:**
1. Click botón "Markdown"
2. Vuelve a vista split-screen
3. Edita sintaxis markdown directamente

---

## 🎨 Características del Modo Visual (WYSIWYG)

### Toolbar Rica
- **Formato de texto**: Bold, Italic, Code
- **Headers**: H1, H2, H3
- **Listas**: Bullets, Numeradas, Tasks (checkboxes)
- **Bloques**: Quotes, Links, Imágenes, Tablas, Línea Horizontal
- **Historial**: Undo, Redo

### Atajos de Teclado
- `Ctrl+B` → Negrita
- `Ctrl+I` → Cursiva
- `Ctrl+Z` → Deshacer
- `Ctrl+Y` → Rehacer
- Y todos los atajos del modo Markdown

---

## 🛠️ Tecnologías Utilizadas

### Nuevas Dependencias
```json
{
  "@tiptap/react": "^latest",
  "@tiptap/starter-kit": "^latest",
  "@tiptap/extension-link": "^latest",
  "@tiptap/extension-image": "^latest",
  "@tiptap/extension-table": "^latest",
  "@tiptap/extension-table-row": "^latest",
  "@tiptap/extension-table-header": "^latest",
  "@tiptap/extension-table-cell": "^latest",
  "@tiptap/extension-task-list": "^latest",
  "@tiptap/extension-task-item": "^latest",
  "tiptap-markdown": "^latest"
}
```

### Firebase Storage
- Ya configurado en el proyecto
- Ruta de subida: `media/content/images/{timestamp}_{filename}`
- Integrado con sistema existente

---

## 🔧 Problemas Solucionados

### ✅ Imágenes no se mostraban
**Antes:** Solo aparecía `[Image: alt]`  
**Ahora:** Imágenes reales con lightbox zoom

### ✅ Tablas se rompían
**Antes:** Tablas junto a asteriscos u otros elementos causaban errores de parsing  
**Ahora:** Auto-formateo agrega líneas vacías antes/después de tablas

### ✅ No había forma de subir archivos
**Antes:** Solo se podía insertar URLs manualmente  
**Ahora:** Dialog con drag & drop, preview, y subida automática a Firebase

### ✅ Experiencia no intuitiva
**Antes:** Solo modo markdown (no amigable para todos)  
**Ahora:** Modo visual tipo Word + markdown para usuarios avanzados

---

## 📝 Ejemplo de Uso Completo

```tsx
import { MarkdownEditor } from '@/components/ui/markdown-editor';
import { useState } from 'react';

function MyComponent() {
  const [content, setContent] = useState('# Mi contenido');

  return (
    <MarkdownEditor
      value={content}
      onChange={setContent}
      placeholder="Escribe aquí..."
      minHeight="600px"
    />
  );
}
```

### Con Auto-Save
```tsx
import { MarkdownEditor } from '@/components/ui/markdown-editor';
import { useAutoSave } from '@/hooks/use-auto-save';
import { useState } from 'react';

function MyComponent() {
  const [content, setContent] = useState('');

  useAutoSave(content, {
    delay: 2000,
    onSave: async (data) => {
      await fetch('/api/save', {
        method: 'POST',
        body: JSON.stringify({ content: data }),
      });
      toast.success('Auto-guardado!');
    },
  });

  return <MarkdownEditor value={content} onChange={setContent} />;
}
```

---

## 🎯 Flujo de Usuario Mejorado

### Usuario Nuevo (No sabe Markdown)
1. Abre editor → Ve toggle "Markdown | Visual"
2. Click "Visual" → Editor tipo Word aparece
3. Usa toolbar para formatear texto (familiar)
4. Inserta imágenes con dialog (drag & drop)
5. Crea tablas visualmente (sin sintaxis)
6. Contenido se guarda automáticamente

### Usuario Avanzado (Conoce Markdown)
1. Usa modo "Markdown" (default)
2. Escribe sintaxis directamente
3. Ve preview en vivo a la derecha
4. Usa atajos de teclado (Ctrl+B, etc.)
5. Usa toolbar para imágenes/tablas complejas

---

## 🚨 Notas Importantes

### Firebase Storage
- Asegúrate que las reglas de Firebase permitan uploads
- Solo admins deberían poder subir (configura en Firebase Rules)
- Archivos se guardan en: `media/content/images/`

### Modo Visual vs Markdown
- El modo visual guarda HTML internamente
- Si cambias de Visual → Markdown, puede haber pérdida de formato complejo
- Para contenido simple (texto, headers, listas, imágenes, tablas) funciona perfecto
- **Recomendación**: Elige un modo y mantente en él para un documento

### Performance
- Imágenes grandes pueden ser lentas
- El lightbox carga imagen completa al abrir
- Auto-save usa debounce (2s) para evitar guardar constantemente

---

## 🎉 Resumen de Mejoras

| Característica | Antes | Ahora |
|----------------|-------|-------|
| **Subida de imágenes** | ❌ Solo URLs manuales | ✅ Dialog con upload a Firebase |
| **Preview de imágenes** | ❌ Placeholder `[Image]` | ✅ Imagen real + lightbox |
| **Tablas** | ❌ Se rompían fácilmente | ✅ Constructor visual + auto-formato |
| **Modo de edición** | ❌ Solo Markdown | ✅ Markdown + Visual (WYSIWYG) |
| **Auto-save** | ❌ No existía | ✅ Cada 2 segundos |
| **Unsaved warning** | ❌ No existía | ✅ Hook disponible |
| **Lightbox** | ❌ No existía | ✅ Click para zoom |
| **UX** | ⚠️ Solo para usuarios técnicos | ✅ Amigable para todos |

---

## 🔮 Mejoras Futuras (Opcionales)

- [ ] Scroll sincronizado entre edit y preview
- [ ] Fullscreen mode para editor
- [ ] Markdown templates predefinidos
- [ ] Drag & drop desde clipboard
- [ ] Editar tablas existentes (no solo crear nuevas)
- [ ] Comprimir imágenes antes de subir
- [ ] Soporte para videos
- [ ] Syntax highlighting en bloques de código (ya funciona en preview)

---

## 📞 Soporte

Si encuentras bugs o necesitas ayuda:
1. Revisa este README primero
2. Verifica que Firebase Storage esté configurado
3. Checa la consola del navegador por errores
4. Asegúrate que tienes las dependencias instaladas (`npm install`)

---

¡Disfruta tu nuevo editor markdown profesional! 🎨✨
