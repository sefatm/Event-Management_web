import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'monthName' })
export class MonthNamePipe implements PipeTransform {
  transform(value: string): string {
    const months = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return months[parseInt(value, 10)] || value;
  }
}
