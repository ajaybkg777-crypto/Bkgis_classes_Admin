import {useLayoutEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {scrollForNavigation} from '../utils/navigationScroll';
export default function NavigationScroll(){
 const {pathname,search,hash,key}=useLocation();
 useLayoutEffect(()=>{
  const previous=window.history.scrollRestoration;
  window.history.scrollRestoration='manual';
  return()=>{window.history.scrollRestoration=previous;};
 },[]);
 useLayoutEffect(()=>scrollForNavigation(hash),[pathname,search,hash,key]);
 return null;
}
