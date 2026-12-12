let canvas;
export function cvs(el) {
  canvas = el;
}
export function log() {}
/**
 * @param {'rect'|'line'|'arc'|'text'|'qbez'|'cbez'} type
 * @param {'fill'|'stroke'|'both'|'wait'} action
 * @param {'begin'|'close'|'full'}[path]
 * @param parameters
 * @param {{width?:number|string, color?:string, font?:string, xAlign?:string, yAlign?:string}} [style]
 * @param {[number, number]}[originShift]
 */
export function draw(type, action, path, parameters, style, originShift) {
  const ctx = canvas.getContext("2d");
  if (originShift) {
    ctx.translate(-1 * originShift[0], -1 * originShift[1]);
    /*draw(
            "rect",
            "fill",
            "full",
            [originShift[0] + (parameters[0]?.[0] ?? parameters[0]) - 5, originShift[1] + (parameters[0]?.[1] ?? parameters[1]) - 5, 10, 10],
            {
              color: "red",
            },
          );*/
  }
  const isPath = path == "begin" || path == "full";
  if (isPath) ctx.beginPath();
  switch (type) {
    case "arc":
      ctx.arc(parameters[0], parameters[1], parameters[2], parameters[3], parameters[4], parameters[5]);
      break;
    case "rect":
      ctx.rect(parameters[0], parameters[1], parameters[2], parameters[3]);
      break;
    case "line":
      if (isPath) ctx.moveTo(parameters[0][0], parameters[0][1]);
      for (let i = 1; i < parameters.length; i++) {
        ctx.lineTo(parameters[i][0], parameters[i][1]);
      }
      break;
    case "text":
      ctx.font = style.font ?? "18px Arial";
      ctx.textAlign = style.xAlign ?? "center";
      ctx.textBaseline = style.yAlign ?? "middle";
      ctx.lineWidth = style.width ?? "1px";
      ctx.strokeStyle = style.color[0];
      ctx.fillStyle = style.color[1];
      ctx.strokeText(parameters[0], parameters[1], parameters[2]);
      ctx.fillText(parameters[0], parameters[1], parameters[2]);
      break;
    case "qbez":
      if (isPath) ctx.moveTo(parameters[0][0], parameters[0][1]);
      ctx.quadraticCurveTo(parameters[1][0], parameters[1][1], parameters[2][0], parameters[2][1]);
      break;
    case "cbez":
      if (isPath) ctx.moveTo(parameters[0][0], parameters[0][1]);
      ctx.bezierCurveTo(parameters[1][0], parameters[1][1], parameters[2][0], parameters[2][1], parameters[3][0], parameters[3][1]);
      break;
    default:
      console.log("type fall through");
      return;
      break;
  }
  if (path == "close" || path == "full") ctx.closePath();
  switch (action) {
    case "fill":
      ctx.fillStyle = style.color;
      ctx.fill();
      break;
    case "stroke":
      ctx.lineWidth = style.width;
      ctx.strokeStyle = style.color;
      ctx.stroke();
      break;
    case "both":
      ctx.fillStyle = style.color[1];
      ctx.fill();
      ctx.lineWidth = style.width;
      ctx.strokeStyle = style.color[0];
      ctx.stroke();
      break;
    default:
      break;
  }
  if (originShift) ctx.translate(originShift[0], originShift[1]);
}
export function clearCanvas() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}
