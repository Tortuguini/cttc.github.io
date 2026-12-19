//Constantes

const greyScale = "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`\'.";

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

ctx.font = "monospace"

const scale = 6;

const buffer = 500;

//Camera settings
const fov = 110;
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
    this.size= 1;

    }
    draw(color){

        let aux= getProjectedPoint(this.x,this.y,this.z);

        this.DepthCords= cordCorrect(aux[0],aux[1]);
        this.DepthCords[2]=aux[2];

        ctx.fillStyle=color;
        ctx.fillRect(this.DepthCords[0]-(this.size/2),this.DepthCords[1]-(this.size/2),this.size,this.size);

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

function normalizarVector(x,y,z){
    let dim = Math.sqrt(x**2+y**2+z**2);
    let v = [x/dim,y/dim,z/dim];
    return v;
}

function productoEscalar(v,u){
    return (v[0]*u[0])+(v[1]*u[1])+(v[2]*u[2]);
}

function productoVectorial(v,u){
    return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
}


function rotarVector(v/*Vector Guia*/,k/*Vector a rotar*/,angle){
    let v_prima = normalizarVector(v[0],v[1],v[2]);

    let a = k.map(function(x){return x * Math.cos(radians(fov))})
    let b = v_prima.map(function(x){return x* productoVectorial(v_prima,k)*Math.sin(radians(fov))})

    let ab = a.map(function (num,idx) {return num +b[idx];})

    return ab;
}

function normalFace(A,B,C,D,P){
    ab = [B[0]-A[0],B[1]-A[1],B[2]-A[2]];
    ac = [C[0]-A[0],C[1]-A[1],C[2]-A[2]];

    let n1 = productoVectorial(ab,ac);

    let s1 = productoEscalar(n1,[P[0]-A[0],P[1]-A[1],P[2]-A[2]]);


    let r1 = productoEscalar(n1,[D[0]-A[0],D[1]-A[1],D[2]-A[2]]);

    if (Math.sign(s1)== Math.sign(r1) || Math.sign(s1) == 0){
        return true;
    }else{
        return false;
    }

}

function InView(x,y,z){

    let P = [x,y,z];

    let PlaneAxis = getPlaneAxis();//0,x/1,y/2,z

    //o de fov/2 e para que o maximo angulo non sexa + de 90, esto poderiase mirar decambialo

    //Vectores guias para as esquinas
    let m = rotarVector(PlaneAxis[2],PlaneAxis[0],radians(fov/2));
    let l = rotarVector(PlaneAxis[2],PlaneAxis[0],radians(-fov/2));


    let b = rotarVector(PlaneAxis[1],m,radians(10));//Esquina inferior dereita

    let c = rotarVector(PlaneAxis[1],l,radians(10));//Esquina inferior esquerda

    let d = rotarVector(PlaneAxis[1],m,radians(-10));//Esquina superior dereita

    let e = rotarVector(PlaneAxis[1],l,radians(-10));//Esquina superior esquerda


    let faceA = normalFace(cameraCords,b,c,d,P);

    let faceB = normalFace(cameraCords,b,d,e,P);

    let faceC = normalFace(cameraCords,d,e,b,P);

    let faceD = normalFace(cameraCords,e,c,b,P);

    let faceE = normalFace(b,c,d,cameraCords,P)

    let inside = faceA && faceB && faceC && faceD && faceE;


    return inside;
}

function getPlaneAxis(){

let y1 = [-Math.sin(radians(camera_angles[1])),Math.cos(radians(camera_angles[1])),0];
let z1 = [-Math.cos(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),-Math.sin(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),Math.cos(radians(camera_angles[0]))];
let x1 = [Math.cos(radians(camera_angles[1]))*Math.cos(radians(camera_angles[0])),Math.sin(radians(camera_angles[1]))*Math.cos(radians(camera_angles[0])),Math.sin(radians(camera_angles[0]))]

return [x1,y1,z1];
}

function getProjectedPoint(x,y,z){

let B=[0,0,0];
let h;
let n;

// Calcular o plano

B[0]= cameraCords[0]+camera_distance* Math.cos(radians(camera_angles[0]))*Math.cos(radians(camera_angles[1]));
B[1]= cameraCords[1]+camera_distance* Math.cos(radians(camera_angles[0]))*Math.sin(radians(camera_angles[1]));
B[2]= cameraCords[2]+camera_distance* Math.sin(radians(camera_angles[0]));

n=[B[0]-cameraCords[0],B[1]-cameraCords[1],B[2]-cameraCords[2]];

h=n[0]*B[0]+n[1]*B[1]+n[2]*B[2];

let D=(-n[0]*x-n[1]*y-n[2]*z+h)/((n[0])**2+(n[1])**2+(n[2])**2)

let P= [x-D*(-n[0]),y-D*(-n[1]),z-D*(-n[2])];


//Calcular as cordenadas dentro do plano do punto
let PlaneAxis = getPlaneAxis();

let dxa = [P[0]-B[0],P[1]-B[1],P[2]-B[2]];

let xx = dxa[0]* PlaneAxis[1][0]+dxa[1]*PlaneAxis[1][1]+dxa[2]* PlaneAxis[1][2]
let yy = dxa[0]* PlaneAxis[2][0]+dxa[1]* PlaneAxis[2][1]+dxa[2]* PlaneAxis[2][2]

return [xx,yy,inView(x,y,z)];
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
triangulo.draw()