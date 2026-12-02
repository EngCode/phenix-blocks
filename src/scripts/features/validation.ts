/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Validation
 * ===> 03 - Default Browser Api
 * ===> 04 - Multiple Validation
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Validation <====*/
PhenixElements.prototype.validation = function (options?:{
    //===> Error Message Default Api
    defaults?:{
        valueMissing?:string,  //===> Error for Missing Values
        typeMismatch?:string,  //===> Error for Type
        tooLong?:string,       //===> Error for too Long Value
        tooShort?:string,      //===> Error for too Short Value
    },
    //====> Different Pattern for Each input <====//
    patterns?:[{
        name?:string,     //===> Input Name Attribute
        pattern?:string,  //===> RegEx Pattern
        message?:string,  //===> Error Message
        position?:string, //===> Message Position [top, bottom]
    }], 
}) {
    //====> Loop Through Phenix Elements <====//
    this.forEach((element:any) => {
        //====> Get Options Data <====//
        let defaults  = options?.defaults,
            patterns  = options?.patterns,
            pageDir   = Phenix(document).direction();

        //===> The Message Goes Next to the Field, or Next to its .control-icon Wrapper <===//
        const anchorOf = (input) => input.parentNode?.classList?.contains('control-icon') ? input.parentNode : input;
        const findMessage = (input, position) => position === 'before' ? Phenix(anchorOf(input)).prev('.px-validation') : Phenix(anchorOf(input)).next('.px-validation');

        //===> Error Handler <===//
        const errorHandler = (input, message, position) => {
            //===> Set Error <===//
            input.classList.add('error');
            input.classList.remove('success');

            //===> Check for Error Message <===//
            let hasError = findMessage(input, position);
            const add_item = (list, text) => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); };

            //====> if already has errors <====//
            if (hasError) {
                //===> get the errors list <===//
                let errors_list = hasError.querySelector('.errors-list');

                //====> if it has error list: add the message once <====//
                if(errors_list) {
                    if (errors_list.querySelector('li:last-child')?.textContent !== message) add_item(errors_list, message);
                //====> Create an Error List <====//
                } else if (hasError.textContent !== message) {
                    let original = hasError.textContent;
                    errors_list = document.createElement('ul');
                    errors_list.className = 'errors-list reset-list';
                    add_item(errors_list, original);
                    add_item(errors_list, message);
                    hasError.replaceChildren(errors_list);
                }
            }

            //===> Create Error Message (as text) before or after the field <===//
            else {
                const box = document.createElement('div');
                box.className = 'px-validation color-danger';
                box.textContent = message;
                anchorOf(input).insertAdjacentElement(position === 'before' ? 'beforebegin' : 'afterend', box);
            }
        };
        //====> Reset Method <====//
        const reset_status = (input, position) => {
             //===> Remove Error <===//
             input.setCustomValidity('');
             input.classList.remove('error', 'success');
             //===> Delete Error Message <===//
             findMessage(input, position)?.remove();
        };

        //===> Control Validation <===//
        let valid_control = (input, submit?) => {
            //===> Already Set Up: only Validate (no second set of listeners) <===//
            if (input.pxValidate) return input.pxValidate(submit);

            //===> Get Error Message Position <===//
            let position = input.getAttribute('data-pos') || "after";

            //====> Validation Handler <====//
            let validate = (submit?) => {
                let hasError = false;
                let message = input.getAttribute('data-message');
                //===> Set Error <===//
                input.classList.add('error');
                input.classList.remove('success');

                //====> Checkboxes <====//
                if (input.getAttribute('type') === "checkbox" && !input.checked) {
                    hasError = true;
                    if (!message) message = pageDir == 'ltr' ? "Must check to continue" : "يجب الموافقة للمتابعة.";
                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                }

                //====> .Value Check. <====//
                else if (input.validity.valueMissing) {
                    hasError = true;
                    if (!message) message = defaults?.valueMissing || (pageDir == 'ltr' ? "This field is required!" : "هذا الحقل مطلوب يرجي وضع قيمة");
                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                }

                //====> .Type/Bad/Pattern Check. <====//
                else if (input.validity.typeMismatch || input.validity.badInput || input.validity.patternMismatch) {
                    hasError = true;

                    if (!message && input.getAttribute('type') === "email") {
                        message = pageDir == 'ltr' ? "Please enter a valid E-Mail!" : "من فضلك ادخل عنوان بريد صحيح.";
                    } else if (!message) {
                        message = defaults?.typeMismatch || (pageDir == 'ltr' ? "Please correct your value." : "لقد ادخلت قيمة خاطئه يرجي التصحيح.");
                    }

                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                } 
                
                //====> Email Validation <====//
                else if (input.getAttribute('type') === "email" && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(input.value) === false) {
                    hasError = true;
                    if (!message && input.getAttribute('type') === "email") {
                        message = pageDir == 'ltr' ? "Please enter a valid e-mail!" : "من فضلك ادخل عنوان بريد صحيح.";
                    }
                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                }

                //====> .Too-Long Check. <====//
                else if (input.validity.tooLong || input.validity.rangeOverflow) {
                    hasError = true;
                    if (!message) message = defaults?.tooLong || (pageDir == 'ltr' ? "You have exceeded the maximum number." : "لقد تخطيت الحد الاقصي يرجي تصحيح القيمة.");
                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                }

                //====> .Too-Short Check. <====//
                else if (input.validity.tooShort || input.validity.rangeUnderflow || input.validity.stepMismatch) {
                    hasError = true;
                    if (!message) message = defaults?.tooShort || (pageDir == 'ltr' ? "Your value is less than the minimum." : "لقد ادخلت قيمة اقل من الحد الادني يرجي التصحيح.");
                    input.setCustomValidity(message);
                    errorHandler(input, message, position);
                }

                //====> .Success. <====//
                else if (input.validity.valid) {
                    //===> Remove Error <===//
                    input.classList.remove('error');
                    //===> Delete Error Message <===//
                    findMessage(input, position)?.remove();
                }

                //===> Do not Submit <===//
                if (submit && hasError) submit.preventDefault();
                return hasError;
            }

            //====> Reset When New Value is Set <====//
            if (input.tagName !== 'SELECT') input.addEventListener("input", event => {
                reset_status(input, position);
                input.checkValidity();
                validate();
            });

            else if (input.tagName === 'SELECT') input.addEventListener("change", event => {
                reset_status(input, position);
                input.checkValidity();
                validate();
            });

            //====> if has invalid value Re-Validate <====//
            input.addEventListener("invalid", invalid => validate());

            //====> Init <====//
            input.pxValidate = validate;
            return validate(submit);
        }

        //===> Active on Form Submit <===//
        if(element.tagName == 'FORM') {
            element.addEventListener('submit', isSubmitting => {
                element.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]), textarea, select, .required').forEach(item => {
                    valid_control(item, isSubmitting);
                });
            });
        }

        //===> Active for Controls <===//
        else {
            valid_control(element);
        }

        //====> Multiple Validation <====//
        if (patterns && patterns.length > 0) patterns.forEach(pattern => {
            //====> Get the Pattern Data <====//
            let inputs    = element.tagName == 'FORM' ? element.querySelectorAll(`[name="${pattern.name}"]`) : [element],
                regEx:any = typeof pattern.pattern === 'string' ? new RegExp(pattern.pattern) : pattern.pattern,
                message   = pattern.message,
                position  = pattern.position || 'after';

            //====> For Each Input <====//
            inputs.forEach(input => {
                //====> Get input Value <====//
                let validate = () => {
                    //====> Check the Pattern <====//
                    if (regEx.test(input.value)) {
                        //===> Set Success <===//
                        input.classList.add('success');
                        input.classList.remove('error');
                        //===> Delete Error Message <===//
                        findMessage(input, position)?.remove();
                    } else {
                        errorHandler(input, message, position);
                    }
                };
                //====> Check While input <====//
                if (input.tagName !== 'SELECT') input.addEventListener('input', validate);
                else if (input.tagName === 'SELECT') input.addEventListener('change', validate);
            });
        });
    });

    //====> Return Phenix Elements <====//
    return this;
}