import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { map, Observable } from "rxjs";
import { RESPONSE_MSG_KEY } from "../decorators/responseMsg.decorator";


@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

    const httpContext = context.switchToHttp();
    const response = httpContext.getResponse();

    const message = this.reflector.getAllAndOverride<string>(RESPONSE_MSG_KEY, [
      context.getHandler(),
      context.getClass()
    ]) ?? "Success";

    return next.handle().pipe(
      map((data) => {
        return {
          statusCode: response.statusCode,
          data,
          message
        }
      })
    );
  }
}
