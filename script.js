//Constantes

const greyScale = "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`\'.";

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

ctx.font = "monospace"

const scale = 6;

const buffer = 500;

//Camera settings
const fov = 100;
const cameraCords = [60,-100,10];
const camera_angles = [0,0];// al[0], bet[1]
const focalLenght =100;
const camera_distance=10;


const d = new Date();
const secPorFrame = 1/50;
const msPorFrame= secPorFrame *100;
const sizex = window.innerWidth;
const sizey = window.innerHeight-15;
//Classes

class Vertex {
    constructor(x,y,z){
    this.x=x;
    this.y=y;
    this.z=z;
    this.DepthCords;
    }
    draw(color){

        let aux= getCameraPlane(this.x,this.y,this.z)

        this.DepthCords= cordCorrect(aux[0],aux[1]);

        let size =1;

        ctx.fillStyle=color;
        ctx.fillRect(this.DepthCords[0]-(size/2),this.DepthCords[1]-(size/2),size,size);

    }
}

class Triangle{
    constructor(v1,v2,v3,color){
        this.vertexs = [v1,v2,v3];
        this.color = color;
        this.vertices = [];
        this.draw();
    }

    draw(){

        for (const i in this.vertexs){
            this.vertexs[i].draw(this.color);
            this.vertices.push([this.vertexs[i].DepthCords[0],this.vertexs[i].DepthCords[1]]);

        }

        ctx.beginPath();
        ctx.moveTo(this.vertices[0][0],this.vertices[0][1]);
        ctx.lineTo(this.vertices[1][0],this.vertices[1][1]);
        ctx.lineTo(this.vertices[2][0],this.vertices[2][1]);
        ctx.moveTo(this.vertices[2][0],this.vertices[2][1]);
        ctx.lineTo(this.vertices[0][0],this.vertices[0][1]);


        ctx.strokeStyle="white";
        ctx.lineWidth=0.5;
        ctx.stroke();

    }


}


//Variables----------------------

// posicion do click, para poder eliminalo, e o marxe de limpeza
let playerPos;
let eraseable = false;
const sizeClear = -15;


//Functions

function cordCorrect(x,y){
    return [x+(sizex/2),(sizey/2)-y];
}

function radians(degrees){
    return degrees*(Math.PI/180)
}
function dim(f){
    return Math.sqrt(f[0]**2+f[1]**2+f[2]**2)
}

function getCameraPlane(x,y,z){

let B=[0,0,0];
let h;
let n;

B[0]= cameraCords[0]+(camera_distance* Math.cos(camera_angles[0]*(Math.PI/180))*Math.cos(camera_angles[1]*(Math.PI/180)));
B[1]= cameraCords[1]+camera_distance* Math.cos(camera_angles[0]*(Math.PI/180))*Math.sin(camera_angles[1]*(Math.PI/180));
B[2]= cameraCords[2]+camera_distance* Math.sin(camera_angles[0]*(Math.PI/180));

n=[B[0]-cameraCords[0],B[1]-cameraCords[1],B[2]-cameraCords[2]];

h=n[0]*B[0]+n[1]*B[1]+n[2]*B[2];

let D=(-n[0]*x-n[1]*y-n[2]*z+h)/((n[0])**2+(n[1])**2+(n[2])**2)

let P= [x-D*(-n[0]),y-D*(-n[1]),z-D*(-n[2])];

let y1 = [-Math.sin(radians(camera_angles[1])),Math.cos(radians(camera_angles[1])),0];
let z1 = [-Math.cos(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),-Math.sin(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),Math.cos(radians(camera_angles[0]))];

let dxa = [P[0]-B[0],P[1]-B[1],P[2]-B[2]];

let xx = dxa[0]* y1[0]+dxa[1]* y1[1]+dxa[2]* y1[2]
let yy = dxa[0]* z1[0]+dxa[1]* z1[1]+dxa[2]* z1[2]

return [xx,yy];
}



function HDcanvas(){

canvas.style.width = sizex +"px";
canvas.style.height = sizey +"px";

canvas.width = Math.floor(sizex * scale);
canvas.height = Math.floor(sizey * scale);

ctx.scale(scale, scale);

}

const resize = () => {
    HDcanvas()
}

function mousepos (e) {
    let x = e.offsetX;
    let y = e.offsetY;

    return[x,y];
}

function drawOnMouse(e){
    let pos= mousepos(e);

    if(eraseable != false ){

    //o 10 e o 3 son valores especificos para o cracter @
    ctx.clearRect(playerPos[0]+10,playerPos[1]+3,sizeClear,sizeClear);

    playerPos = pos;

    }else{
    eraseable = true;
    playerPos = pos;
    }

    ctx.fillStyle="red";
    ctx.fillText("@",pos[0],pos[1]);

}

//Inicializacion
resize()
window.addEventListener('resize',resize)
//window.addEventListener("click",(e) =>{drawOnMouse(e)})

const a = new Vertex(0,0,0)
const b = new Vertex(100,0,-100)
const c = new Vertex(60,100,100)

const triangulo = new Triangle(a,b,c,"red")