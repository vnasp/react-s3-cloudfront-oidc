# React + S3 + CloudFront + OIDC

Proyecto de referencia que muestra cómo desplegar una SPA de React en AWS utilizando Amazon S3, Amazon CloudFront y autenticación federada mediante OIDC con GitHub Actions.

El objetivo no es construir una aplicación compleja, sino entender el flujo completo de despliegue moderno para sitios estáticos:

- Almacenamiento del build en Amazon S3.
- Distribución global mediante Amazon CloudFront.
- Acceso privado al bucket mediante Origin Access Control (OAC).
- Integración de GitHub Actions con AWS mediante OIDC.
- Despliegue automatizado sin access keys.
- Invalidación automática de caché en CloudFront.
- Soporte para rutas de SPA mediante custom error pages.

La guía incluida en la aplicación documenta paso a paso el proceso realizado desde la consola de AWS y GitHub, incluyendo errores comunes encontrados durante la configuración y las decisiones tomadas para mantener una arquitectura simple y segura.

## Arquitectura

React → GitHub Actions → OIDC → IAM Role → Amazon S3 → Amazon CloudFront

## Qué aprenderás

- Crear un bucket S3 privado para contenido estático.
- Configurar CloudFront como CDN y punto de entrada público.
- Entender el propósito de Origin Access Control (OAC).
- Configurar un proveedor OIDC para GitHub Actions.
- Crear roles IAM con permisos mínimos.
- Automatizar despliegues mediante GitHub Actions.
- Verificar el funcionamiento de rutas SPA y la invalidación de caché.

## Tecnologías

- React
- React Router
- AWS S3
- AWS CloudFront
- AWS IAM
- GitHub Actions
- OpenID Connect (OIDC)

Este proyecto está pensado como material de aprendizaje para desarrolladores que quieran comprender cómo publicar aplicaciones frontend estáticas en AWS utilizando prácticas modernas de autenticación y despliegue continuo.
