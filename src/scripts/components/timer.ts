/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Timer Component
 * ===> 03 - Get Options Data
 * ===> 04 - Timer Handler
 * ===> 05 - Timer Loop
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Timer Component <====*/
PhenixElements.prototype.timer = function (options?:{
    type?:string,    //===> Timer Type [countdown, stopwatch]
    time?:string,    //===> countdown: Hour:Minutes[:Seconds] of the date; stopwatch: the time to count up to [hh:mm:ss, mm:ss, ss]
    date?:string,    //===> Date = Year-Month-Day
    message?:string, //===> Time End Message
    lazyloading?:boolean,   //===> Lazyloading Timer
}) {
    //====> Loop Through Phenix Elements <====//
    this.forEach((element:any) => {
        //====> Get Options Data <====//
        let type = element.getAttribute('data-type') || options?.type || 'countdown',
            time = element.getAttribute('data-time') || options?.time || '00:00',
            date = element.getAttribute('data-date')?.replace(/:/g, "/") || options?.date?.replace(/:/g, "/") || '',
            message = element.getAttribute('data-message') || options?.message || 'Time is up.',
            lazyloading = element.getAttribute('data-lazy') || options?.lazyloading;

        //====> Create Custom Event <====//
        const start_event = new Event('timerStart'),
              end_event = new Event('timerEnd');

        //====> Time is Up <====//
        const time_up = () => {
            element.innerHTML = `<p class="timer-message reset-block">${message}</p>`;
            element.classList.add('px-timer-ended');
            element.dispatchEvent(end_event);
        };

        //====> Stopwatch: counts up from 00 to data-time [hh:mm:ss, mm:ss or ss], or forever when it is 0 <====//
        const stopwatch_handler = () => {
            //====> The Units Shown Follow the data-time Format <====//
            let units = time.split(':').map(unit => parseInt(unit, 10) || 0),
                target = units.reduce((total, unit) => total * 60 + unit, 0),
                total_seconds = 0,
                childs:any = {
                    hours   : units.length >= 3 ? element.querySelector('.hours')   || Phenix(element).insert('append', `<span data-label="hours" class="hours">00</span>`) : null,
                    minutes : units.length >= 2 ? element.querySelector('.minutes') || Phenix(element).insert('append', `<span data-label="minutes" class="minutes">00</span>`) : null,
                    seconds : element.querySelector('.seconds') || Phenix(element).insert('append', `<span data-label="seconds" class="seconds">00</span>`),
                };

            //====> Fire Starting Event <====//
            setTimeout(() => element.dispatchEvent(start_event), 200);

            //====> Time Loop <====//
            let update = setInterval(() => {
                total_seconds++;
                //====> Split into the Shown Units [the largest shown unit keeps the rest] <====//
                let hours = units.length >= 3 ? Math.floor(total_seconds / 3600) : 0,
                    minutes = units.length >= 2 ? Math.floor((total_seconds - hours * 3600) / 60) : 0,
                    seconds = total_seconds - hours * 3600 - minutes * 60;

                //====> Update Timer <====//
                if (childs.hours) childs.hours.innerHTML = hours.toString().padStart(2, '0');
                if (childs.minutes) childs.minutes.innerHTML = minutes.toString().padStart(2, '0');
                childs.seconds.innerHTML = seconds.toString().padStart(2, '0');

                //====> Clear Time Loop <====//
                if (target > 0 && total_seconds >= target) {
                    clearInterval(update);
                    time_up();
                }
            }, 1000);
        };

        //====> Timer Handler <====//
        let timer_handler = () => {
            //====> Stopwatch Mode <====//
            if (type === 'stopwatch') return stopwatch_handler();

            //====> Timer Markup Elements <====//
            let childs  = {
                seconds : element.querySelector('.seconds') || Phenix(element).insert('append', `<span data-label="seconds" class="seconds">00</span>`),
                minutes : element.querySelector('.minutes') || Phenix(element).insert('append', `<span data-label="minutes" class="minutes">00</span>`),
                hours   : element.querySelector('.hours')   || Phenix(element).insert('append', `<span data-label="hours" class="hours">00</span>`),
                days    : element.querySelector('.days')    || Phenix(element).insert('append', `<span data-label="days" class="days">00</span>`)
            };

            //====> Convert Date to YYYY-MM-DD: YYYY-MM-DD, DD-MM-YYYY, or MM-DD-YYYY when the middle part is over 12; any separator <====//
            let parts = date.split(/\D+/).filter(Boolean);
            if (parts.length === 3) {
                if (parts[0].length < 4) parts = parseInt(parts[1]) > 12 ? [parts[2], parts[0], parts[1]] : [parts[2], parts[1], parts[0]];
                date = parts.map(part => part.padStart(2, '0')).join('-');
            }

            //====> Pad the Time [9:5 => 09:05] <====//
            time = time.split(':').map(part => part.trim().padStart(2, '0')).concat(['00']).slice(0, Math.max(2, time.split(':').length)).join(':');

            //====> Fire Starting Event <====//
            setTimeout(() => element.dispatchEvent(start_event), 200);

            //====> Time Loop <====//
            let stringDate = new Date(`${date}T${time}`).getTime(),
                update = setInterval(function () {
                    //====> Get Elapsed Time <====//
                    let current = new Date().getTime(),
                        elapsed = stringDate - current,
                        //====> Timer Calculation <====//
                        days = Math.floor(elapsed / (1000 * 60 * 60 * 24)),
                        hours = Math.floor((elapsed % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                        minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60)),
                        seconds = Math.floor((elapsed % (1000 * 60)) / 1000);
        
                    //====> Update Timer <====//
                    childs.seconds.innerHTML = seconds.toString().padStart(2, '0');
                    childs.minutes.innerHTML = minutes.toString().padStart(2, '0');
                    childs.hours.innerHTML = hours.toString().padStart(2, '0');
                    childs.days.innerHTML = days.toString().padStart(2, '0');
        
                    //====> Clear Time Loop <====//
                    if (elapsed < 0) {
                        clearInterval(update);
                        time_up();
                    }
                }, 1000);
        }

        //====> Set Timer <====//
        if (lazyloading && lazyloading !== 'false') {
            //====> Add Loading State <====//
            element.classList.add('px-is-loading');

            //====> First View Handler <====//
            Phenix(element).inView({
                offset: 100,
                callback: () => {
                    //====> Remove Loading State <====//
                    element.classList.remove('px-is-loading');
                    //====> Start Timer <====//
                    timer_handler();
                },
                feature: 'timer'
            });
        } else {
            timer_handler();
        }
    });

    //====> Return Phenix Elements <====//
    return this;
}