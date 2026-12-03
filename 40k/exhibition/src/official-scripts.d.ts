declare module 'playcanvas/scripts/esm/third-person-controller.mjs' {
  import { KeyboardMouseSource, Script } from 'playcanvas';

  export class ThirdPersonController extends Script {
    protected _desktopInput: KeyboardMouseSource;
    modelYawOffset: number;
    speedGround: number;
    jumpForce: number;
  }
}
