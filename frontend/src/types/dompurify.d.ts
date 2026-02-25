declare module 'dompurify' {
  export function sanitize(source: string | Node, config?: any): string;
  const DOMPurify: {
    sanitize(source: string | Node, config?: any): string;
  };
  export default DOMPurify;
}
