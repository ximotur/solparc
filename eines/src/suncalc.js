/* SunCalc 1.9.0, només la part del sol. (c) 2011-2015 Vladimir Agafonkin, BSD-2-Clause. https://github.com/mourner/suncalc */
(function(){ 'use strict';
var PI=Math.PI, sin=Math.sin, cos=Math.cos, tan=Math.tan, asin=Math.asin, atan=Math.atan2, acos=Math.acos, rad=PI/180;
var dayMs=864e5, J1970=2440588, J2000=2451545, e=rad*23.4397, J0=0.0009;
function toDays(date){ return date.valueOf()/dayMs - 0.5 + J1970 - J2000; }
function fromJulian(j){ return new Date((j + 0.5 - J1970)*dayMs); }
function rightAscension(l,b){ return atan(sin(l)*cos(e) - tan(b)*sin(e), cos(l)); }
function declination(l,b){ return asin(sin(b)*cos(e) + cos(b)*sin(e)*sin(l)); }
function solarMeanAnomaly(d){ return rad*(357.5291 + 0.98560028*d); }
function eclipticLongitude(M){ return M + rad*(1.9148*sin(M) + 0.02*sin(2*M) + 0.0003*sin(3*M)) + rad*102.9372 + PI; }
function approxTransit(Ht,lw,n){ return J0 + (Ht + lw)/(2*PI) + n; }
function solarTransitJ(ds,M,L){ return J2000 + ds + 0.0053*sin(M) - 0.0069*sin(2*L); }
var times=[[-0.833,'sunrise','sunset'],[-0.3,'sunriseEnd','sunsetStart'],[-6,'dawn','dusk'],[-12,'nauticalDawn','nauticalDusk'],[-18,'nightEnd','night'],[6,'goldenHourEnd','goldenHour']];
var SunCalc={};
SunCalc.getPosition=function(date,lat,lng){
  var lw=rad*-lng, phi=rad*lat, d=toDays(date), L=eclipticLongitude(solarMeanAnomaly(d)), dec=declination(L,0), H=rad*(280.16 + 360.9856235*d) - lw - rightAscension(L,0);
  return {azimuth:atan(sin(H), cos(H)*sin(phi) - tan(dec)*cos(phi)), altitude:asin(sin(phi)*sin(dec) + cos(phi)*cos(dec)*cos(H))};
};
SunCalc.getTimes=function(date,lat,lng){
  var lw=rad*-lng, phi=rad*lat, d=toDays(date), n=Math.round(d - J0 - lw/(2*PI)), ds=approxTransit(0,lw,n), M=solarMeanAnomaly(ds), L=eclipticLongitude(M), dec=declination(L,0), Jnoon=solarTransitJ(ds,M,L);
  var result={solarNoon:fromJulian(Jnoon), nadir:fromJulian(Jnoon - 0.5)};
  for(var i=0;i<times.length;i++){
    var w=acos((sin(times[i][0]*rad) - sin(phi)*sin(dec))/(cos(phi)*cos(dec))), Jset=solarTransitJ(approxTransit(w,lw,n),M,L);
    result[times[i][1]]=fromJulian(Jnoon - (Jset - Jnoon)); result[times[i][2]]=fromJulian(Jset);
  }
  return result;
};
window.SunCalc=SunCalc;
}());
