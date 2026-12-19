/* Heart Rate Service data stays in memory. Demo devices never supply live data. */
const Signals = (() => {
  function parse(data) {
    if (data.byteLength < 2) return null;
    const flags = data.getUint8(0);
    if ((flags & 4) && !(flags & 2)) return null;
    if ((flags & 1) && data.byteLength < 3) return null;
    const value = flags & 1 ? data.getUint16(1, true) : data.getUint8(1);
    return value >= 30 && value <= 220 ? value : null;
  }

  function status(source, now) {
    if (source.demo) return {label:'Demo', value:source.value};
    if (source.stopped) return {label:'Disconnected', value:null};
    if (source.seen == null) return {label:'Waiting', value:null};
    if (now < source.seen || now - source.seen >= 5000) return {label:'Stale', value:null};
    return source.value == null ? {label:'Weak signal', value:null} :
      {label:'Current', value:source.value};
  }

  function elapsed(workout, now) {
    return workout.saved + (workout.since == null ? 0 : Math.max(0, now - workout.since));
  }

  function pause(workout, now) {
    return {...workout, saved:elapsed(workout, now), since:null};
  }

  function resume(workout, now) {
    return workout.since == null ? {...workout, since:now} : workout;
  }

  async function connect(onChange, existing) {
    const device = await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});
    const known=existing.get(device.id);
    if (known && !known.stopped && device.gatt.connected) return known;
    if (known) {
      known.close();
      existing.delete(device.id);
    }
    const source = {device, name:device.name || 'Heart monitor', seen:null, value:null};
    function lost() {
      source.stopped = true;
      source.value = null;
      onChange(source);
    }
    device.addEventListener('gattserverdisconnected', lost);
    try {
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('heart_rate');
      const channel = await service.getCharacteristic('heart_rate_measurement');
      const receive = e => {
        if (source.stopped) return;
        source.seen = Date.now();
        source.value = parse(e.target.value);
        onChange(source);
      };
      source.close = () => {
        device.removeEventListener('gattserverdisconnected', lost);
        channel.removeEventListener('characteristicvaluechanged', receive);
        device.gatt.disconnect();
        source.stopped = true;
      };
      channel.addEventListener('characteristicvaluechanged', receive);
      await channel.startNotifications();
      return source;
    } catch (error) {
      device.removeEventListener('gattserverdisconnected', lost);
      if (device.gatt.connected) device.gatt.disconnect();
      throw error;
    }
  }
  return {parse, status, elapsed, pause, resume, connect};
})();
globalThis.Signals = Signals;
