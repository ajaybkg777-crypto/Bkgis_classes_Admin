// These are browser-only SPAs. Dependency client directives have no server boundary here.
export function clientBuildWarning(warning,warn){
  const file=String(warning.id||warning.loc?.file||'').replaceAll('\\','/');
  const knownClientDependency=/\/node_modules\/(?:react|react-dom|react-router|react-router-dom|framer-motion|motion-dom|motion-utils)\//.test(file);
  if(warning.code==='MODULE_LEVEL_DIRECTIVE'&&String(warning.message).includes('"use client"')&&knownClientDependency)return;
  warn(warning);
}
export function clientVendorChunk(id){
  const file=id.replaceAll('\\','/');
  if(file.includes('commonjsHelpers'))return 'react-vendor';
  if(!file.includes('/node_modules/'))return;
  if(/\/node_modules\/(?:react|react-dom|react-router|react-router-dom|scheduler)\//.test(file))return 'react-vendor';
  if(/\/node_modules\/(?:framer-motion|motion-dom|motion-utils)\//.test(file))return 'motion-vendor';
  if(/\/node_modules\/(?:react-icons|lucide-react)\//.test(file))return 'icons-vendor';
}
