/**
 * @name SATANET-FARM
 * @version 1.0.0
 * @description Accepting and completing tasks
 * @author Satanet
 * @updateUrl https://raw.githubusercontent.com/FarmerSatanet/farm-sbro/refs/heads/main/SATANET-FARM.plugin.js
 */

/*
 * Original script:
 * https://gist.github.com/aamiaa/204cd9d42013ded9faf646fae7f89fbb
 */

module.exports = class SATANET_FARM {


    start() {

        if (this.started)
            return;


        this.started = true;



        this.interval = setInterval(() => {

            this.addButton();

        }, 1000);

    }





    addButton() {


        const heading = [
            ...document.querySelectorAll("h2")
        ]
        .find(
            x => x.textContent.includes(
                "Доступные задания"
            )
        );



        if (!heading)
            return;



        const controls =
            heading.parentElement.querySelector(
                ".headingControls__57454"
            );



        if (!controls)
            return;



        if (
            document.getElementById(
                "satanet-start-button"
            )
        )
            return;




        const button =
            document.createElement(
                "button"
            );



        button.id =
            "satanet-start-button";



        button.className =
            "button_a22cb0 sm_a22cb0 secondary_a22cb0 hasText_a22cb0";



        button.type =
            "button";



        button.innerHTML = `

            <div class="buttonChildrenWrapper_a22cb0">

                <div class="buttonChildren_a22cb0">

                    <span class="lineClamp1__4bd52 text-sm/medium_cf4812">
                        Запуск
                    </span>

                </div>

            </div>

        `;



        button.onclick = () => {


            this.runFarm();


        };



        controls.appendChild(button);


    }







    async runFarm() {


        BdApi.UI.showToast(
            "Принятие заданий...",
            {
                type:"info"
            }
        );



        this.acceptTasks();



        setTimeout(()=>{


            this.selectPlatform();



        },1000);




        setTimeout(()=>{


            BdApi.UI.showToast(
                "Запуск скрипта...",
                {
                    type:"info"
                }
            );



            this.loadGist();



        },4000);



    }









    acceptTasks(){


        const buttons =

            [
                ...document.querySelectorAll("button")
            ]
            .filter(
                btn =>
                    btn.innerText.trim()
                    ===
                    "Принять задание"
            );



        if(!buttons.length)
            return;



        buttons.forEach((btn,index)=>{


            if(!btn.dataset.sataClicked){


                btn.dataset.sataClicked = "true";



                setTimeout(()=>{


                    btn.click();



                    console.log(
                        "[SATANET] Принято задание",
                        index + 1
                    );


                },index * 500);


            }


        });


    }









    selectPlatform(){


        let scrollCount = 0;



        this.platformInterval = setInterval(() => {



            const quests =

                [
                    ...document.querySelectorAll("article")
                ];



            let found = false;



            quests.forEach(quest=>{


                const selector =

                    quest.querySelector(
                        ".platformSelectorPrimary__960ef"
                    );



                if(!selector)
                    return;



                if(
                    !selector.innerText.includes(
                        "Для начала выберите платформу"
                    )
                )
                    return;



                if(selector.dataset.sataPlatform)
                    return;



                found = true;



                selector.dataset.sataPlatform =
                    "true";



                selector.click();




                setTimeout(()=>{



                    const options =

                        [
                            ...document.querySelectorAll(
                                "[role='option']"
                            )
                        ];



                    const pc =

                        options.find(
                            option =>
                                option.innerText.trim()
                                ===
                                "Задание на компьютере"
                        );



                    if(pc){


                        pc.click();



                        console.log(
                            "[SATANET] Выбрано ПК"
                        );



                    }



                },700);



            });





            if(!found){



                window.scrollBy(
                    0,
                    700
                );



                scrollCount++;



                console.log(
                    "[SATANET] Скролл поиска платформы:",
                    scrollCount
                );



            }





            if(scrollCount > 10){



                clearInterval(
                    this.platformInterval
                );



                console.log(
                    "[SATANET] Поиск платформ завершён"
                );



            }




        },1500);



    }


    async loadGist(){


        const gistURL =

        "https://gist.githubusercontent.com/aamiaa/204cd9d42013ded9faf646fae7f89fbb/raw";



        try {



            const response =
                await fetch(gistURL);



            const text =
                await response.text();




            const start =
                text.indexOf(
                    "```js"
                );



            if(start === -1){


                BdApi.UI.showToast(
                    "JS код не найден",
                    {
                        type:"error"
                    }
                );


                return;

            }





            const end =
                text.indexOf(
                    "```",
                    start + 5
                );



            if(end === -1){


                BdApi.UI.showToast(
                    "Конец кода не найден",
                    {
                        type:"error"
                    }
                );


                return;

            }





            const code =

                text.substring(
                    start + 5,
                    end
                )
                .trim();





            BdApi.UI.showToast(
                "Код успешно найден",
                {
                    type:"success"
                }
            );




            this.executeCode(code);



        }


        catch(error){


            console.error(error);



            BdApi.UI.showToast(
                "Ошибка загрузки",
                {
                    type:"error"
                }
            );


        }


    }









    executeCode(code){


        try{


            eval(code);



            BdApi.UI.showToast(
                "Код выполняется",
                {
                    type:"success"
                }
            );



        }


        catch(error){


            console.error(error);



            BdApi.UI.showToast(
                "Ошибка выполнения",
                {
                    type:"error"
                }
            );


        }


    }









    stop(){


        this.started = false;



        clearInterval(
            this.interval
        );



        const button =
            document.getElementById(
                "satanet-start-button"
            );



        if(button)
            button.remove();


    }



};
